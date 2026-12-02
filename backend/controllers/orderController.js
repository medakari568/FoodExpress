const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

// Transitions autorisées dans le cycle de vie d'une commande
const TRANSITIONS = {
    en_attente: ['acceptee', 'annulee'],
    acceptee: ['en_preparation', 'annulee'],
    en_preparation: ['en_livraison'],
    en_livraison: ['livree'],
    livree: [],
    annulee: []
};

const POPULATE = [
    { path: 'client', select: 'nom prenom telephone email' },
    { path: 'restaurant', select: 'nom owner' }
];

// POST /api/orders { adresseLivraison, remarque, modePaiement } : commande à partir du panier
exports.createOrder = async (req, res) => {
    try {
        const { adresseLivraison, remarque, modePaiement } = req.body;
        if (!adresseLivraison) {
            return res.status(400).json({ message: "L'adresse de livraison est obligatoire" });
        }

        const panier = await Cart.findOne({ client: req.user._id });
        if (!panier || !panier.articles.length) {
            return res.status(400).json({ message: 'Votre panier est vide' });
        }

        const restaurant = await Restaurant.findById(panier.restaurant);
        if (!restaurant || restaurant.statut !== 'valide' || !restaurant.isOpen) {
            return res.status(400).json({ message: "Ce restaurant n'accepte pas de commandes pour le moment" });
        }

        // Les prix sont relus en base : le total est calculé par le serveur
        const articles = [];
        for (const ligne of panier.articles) {
            const plat = await Dish.findById(ligne.plat);
            if (!plat || !plat.disponible) {
                return res.status(400).json({ message: 'Un plat de votre panier n\'est plus disponible' });
            }
            articles.push({ plat: plat._id, nom: plat.nom, quantite: ligne.quantite, prixUnitaire: plat.prix });
        }

        const sousTotal = articles.reduce((s, a) => s + a.prixUnitaire * a.quantite, 0);
        const commande = await Order.create({
            client: req.user._id,
            restaurant: restaurant._id,
            articles,
            adresseLivraison,
            remarque,
            modePaiement,
            sousTotal,
            fraisLivraison: restaurant.fraisLivraison,
            total: sousTotal + restaurant.fraisLivraison
        });

        // Le panier est vidé après la commande
        panier.articles = [];
        panier.restaurant = null;
        await panier.save();

        res.status(201).json(commande);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// GET /api/orders/my-orders : historique du client connecté
exports.getMyOrders = async (req, res) => {
    try {
        const commandes = await Order.find({ client: req.user._id }).populate(POPULATE).sort({ createdAt: -1 });
        res.json(commandes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/orders/restaurant : commandes des restaurants du restaurateur (toutes pour l'admin)
exports.getRestaurantOrders = async (req, res) => {
    try {
        let filtre = {};
        if (req.user.role !== 'admin') {
            const restaurants = await Restaurant.find({ owner: req.user._id }).select('_id');
            filtre = { restaurant: { $in: restaurants.map(r => r._id) } };
        }
        if (req.query.statut) filtre.statut = req.query.statut;

        const commandes = await Order.find(filtre).populate(POPULATE).sort({ createdAt: -1 });
        res.json(commandes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Le client, le restaurateur concerné ou l'admin peuvent consulter une commande
const peutVoir = (user, commande) =>
    user.role === 'admin' ||
    String(commande.client._id) === String(user._id) ||
    String(commande.restaurant.owner) === String(user._id);

// GET /api/orders/:id
exports.getOrderById = async (req, res) => {
    try {
        const commande = await Order.findById(req.params.id).populate(POPULATE);
        if (!commande) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }
        if (!peutVoir(req.user, commande)) {
            return res.status(403).json({ message: 'Accès refusé' });
        }
        res.json(commande);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// PUT /api/orders/:id/status { statut } : faire avancer la commande
exports.updateStatus = async (req, res) => {
    try {
        const { statut } = req.body;
        const commande = await Order.findById(req.params.id).populate('restaurant', 'owner');
        if (!commande) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }

        const estClient = String(commande.client) === String(req.user._id);
        const estRestaurateur = String(commande.restaurant.owner) === String(req.user._id);

        // Le client peut seulement annuler une commande encore en attente
        if (req.user.role === 'client') {
            if (!estClient || statut !== 'annulee' || commande.statut !== 'en_attente') {
                return res.status(403).json({ message: 'Vous pouvez seulement annuler une commande en attente' });
            }
        } else if (req.user.role === 'restaurateur' && !estRestaurateur) {
            return res.status(403).json({ message: "Cette commande ne concerne pas votre restaurant" });
        }

        if (commande.statut === 'livree') {
            return res.status(400).json({ message: 'Une commande livrée ne peut plus être modifiée' });
        }
        if (!TRANSITIONS[commande.statut].includes(statut)) {
            return res.status(400).json({ message: `Passage de "${commande.statut}" à "${statut}" non autorisé` });
        }

        commande.statut = statut;
        await commande.save();
        res.json(await commande.populate(POPULATE));
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/orders/:id (admin)
exports.deleteOrder = async (req, res) => {
    try {
        const commande = await Order.findByIdAndDelete(req.params.id);
        if (!commande) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }
        res.json({ message: 'Commande supprimée avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
