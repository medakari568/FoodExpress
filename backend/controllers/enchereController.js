const Enchere = require('../models/Enchere');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const { peutGerer, peutVendre } = require('./restaurantController');

const POPULATE = [
    { path: 'plat', select: 'nom image description' },
    { path: 'restaurant', select: 'nom fraisLivraison owner isOpen statut' }
];

// GET /api/encheres : enchères actives (page publique « Anti-gaspi »)
// Seulement celles qui ont encore des portions, d'un restaurant validé et ouvert
exports.getEncheres = async (req, res) => {
    try {
        const encheres = await Enchere.find({ statut: 'active', quantite: { $gte: 1 } })
            .populate(POPULATE)
            .sort({ debut: -1 });
        res.json(encheres.filter(e => e.plat && peutVendre(e.restaurant)));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/encheres/gestion : celles du restaurateur (toutes pour l'admin)
exports.getMesEncheres = async (req, res) => {
    try {
        let filtre = {};
        if (req.user.role !== 'admin') {
            const restaurants = await Restaurant.find({ owner: req.user._id }).select('_id');
            filtre = { restaurant: { $in: restaurants.map(r => r._id) } };
        }
        const encheres = await Enchere.find(filtre).populate(POPULATE).sort({ debut: -1 });
        res.json(encheres);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/encheres/:id
exports.getEnchereById = async (req, res) => {
    try {
        const enchere = await Enchere.findById(req.params.id).populate(POPULATE);
        if (!enchere) {
            return res.status(404).json({ message: 'Enchère introuvable' });
        }
        res.json(enchere);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// Vérifie les règles de prix et que le plat appartient à un restaurant géré
const verifier = async (user, donnees) => {
    if (Number(donnees.prixPlancher) >= Number(donnees.prixDepart)) {
        return 'Le prix plancher doit être inférieur au prix de départ';
    }
    const plat = await Dish.findById(donnees.plat);
    if (!plat) return 'Plat introuvable';
    const restaurant = await Restaurant.findById(plat.restaurant);
    if (!peutGerer(user, restaurant)) return 'Ce plat ne vous appartient pas';
    donnees.restaurant = restaurant._id;
    return null;
};

// POST /api/encheres (restaurateur) : l'enchère démarre maintenant
exports.createEnchere = async (req, res) => {
    try {
        const { plat, prixDepart, prixPlancher, baisse, intervalleMinutes, quantite } = req.body;
        const donnees = { plat, prixDepart, prixPlancher, baisse, intervalleMinutes, quantite, debut: new Date() };
        if (!(Number(quantite) >= 1)) {
            return res.status(400).json({ message: 'Il faut au moins 1 portion pour lancer une enchère' });
        }

        const erreur = await verifier(req.user, donnees);
        if (erreur) return res.status(400).json({ message: erreur });

        const enchere = await Enchere.create(donnees);
        res.status(201).json(enchere);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/encheres/:id : modifier les paramètres (relancer = recommencer au prix de départ)
exports.updateEnchere = async (req, res) => {
    try {
        const enchere = await Enchere.findById(req.params.id).populate('restaurant');
        if (!enchere) {
            return res.status(404).json({ message: 'Enchère introuvable' });
        }
        if (!peutGerer(req.user, enchere.restaurant)) {
            return res.status(403).json({ message: 'Cette enchère ne vous appartient pas' });
        }

        // Les champs absents gardent leur valeur actuelle
        const donnees = {};
        for (const champ of ['plat', 'prixDepart', 'prixPlancher', 'baisse', 'intervalleMinutes', 'quantite', 'statut']) {
            donnees[champ] = req.body[champ] ?? enchere[champ];
        }
        donnees.plat = donnees.plat._id || donnees.plat;
        const relancer = req.body.relancer;
        const erreur = await verifier(req.user, donnees);
        if (erreur) return res.status(400).json({ message: erreur });

        Object.assign(enchere, donnees);
        if (relancer) {
            enchere.debut = new Date();
            enchere.statut = 'active';
        }
        await enchere.save();
        res.json(enchere);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/encheres/:id
exports.deleteEnchere = async (req, res) => {
    try {
        const enchere = await Enchere.findById(req.params.id).populate('restaurant');
        if (!enchere) {
            return res.status(404).json({ message: 'Enchère introuvable' });
        }
        if (!peutGerer(req.user, enchere.restaurant)) {
            return res.status(403).json({ message: 'Cette enchère ne vous appartient pas' });
        }
        await enchere.deleteOne();
        res.json({ message: 'Enchère supprimée avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// POST /api/encheres/:id/acheter { adresseLivraison } (client)
// Le premier client qui achète paie le prix actuel calculé par le serveur.
exports.acheter = async (req, res) => {
    try {
        if (!req.body.adresseLivraison) {
            return res.status(400).json({ message: "L'adresse de livraison est obligatoire" });
        }

        // Le plat doit exister et le restaurant doit être validé et ouvert
        const verif = await Enchere.findById(req.params.id).populate(POPULATE);
        if (!verif || !verif.plat) {
            return res.status(404).json({ message: 'Enchère introuvable' });
        }
        if (!peutVendre(verif.restaurant)) {
            return res.status(400).json({ message: "Ce restaurant n'accepte pas de commandes pour le moment" });
        }

        // Décrément atomique : impossible de vendre plus de portions que disponibles
        const enchere = await Enchere.findOneAndUpdate(
            { _id: req.params.id, statut: 'active', quantite: { $gte: 1 } },
            { $inc: { quantite: -1 } },
            { new: true }
        ).populate(POPULATE);

        if (!enchere) {
            return res.status(400).json({ message: 'Trop tard : ce plat a déjà été vendu' });
        }
        // Dernière portion vendue : l'enchère se termine
        if (enchere.quantite === 0) {
            await Enchere.updateOne({ _id: enchere._id }, { statut: 'terminee' });
        }

        const prix = enchere.prixActuel();
        const fraisLivraison = enchere.restaurant.fraisLivraison;
        const commande = await Order.create({
            client: req.user._id,
            restaurant: enchere.restaurant._id,
            articles: [{ plat: enchere.plat._id, nom: `${enchere.plat.nom} (anti-gaspi)`, quantite: 1, prixUnitaire: prix }],
            adresseLivraison: req.body.adresseLivraison,
            remarque: `Enchère anti-gaspi : achetée à ${prix} DT au lieu de ${enchere.prixDepart} DT`,
            modePaiement: 'livraison',
            sousTotal: prix,
            fraisLivraison,
            total: prix + fraisLivraison,
            source: 'enchere',
            economie: Math.round((enchere.prixDepart - prix) * 100) / 100
        });

        res.status(201).json(commande);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
