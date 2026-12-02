const Cart = require('../models/Cart');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const { peutVendre } = require('./restaurantController');

// Récupère (ou crée) le panier du client connecté, avec les plats et le restaurant
const chargerPanier = async (clientId) => {
    let panier = await Cart.findOne({ client: clientId });
    if (!panier) {
        panier = await Cart.create({ client: clientId, articles: [] });
    }
    return panier.populate([
        { path: 'articles.plat', select: 'nom prix image disponible' },
        { path: 'restaurant', select: 'nom fraisLivraison isOpen' }
    ]);
};

// GET /api/cart : contenu du panier + sous-total, frais de livraison et total
exports.getCart = async (req, res) => {
    try {
        const panier = await chargerPanier(req.user._id);

        // Les plats supprimés du menu disparaissent du panier
        panier.articles = panier.articles.filter(a => a.plat);

        const sousTotal = panier.articles.reduce((s, a) => s + a.plat.prix * a.quantite, 0);
        const fraisLivraison = panier.articles.length && panier.restaurant ? panier.restaurant.fraisLivraison : 0;

        res.json({ ...panier.toJSON(), sousTotal, fraisLivraison, total: sousTotal + fraisLivraison });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/cart/items { plat, quantite } : ajouter un plat
exports.addItem = async (req, res) => {
    try {
        const quantite = Number(req.body.quantite) || 1;
        if (quantite < 1) {
            return res.status(400).json({ message: 'La quantité doit être au moins 1' });
        }

        const plat = await Dish.findById(req.body.plat);
        if (!plat) {
            return res.status(404).json({ message: 'Plat introuvable' });
        }
        if (!plat.disponible) {
            return res.status(400).json({ message: "Ce plat est indisponible, il ne peut pas être ajouté au panier" });
        }
        if (!peutVendre(await Restaurant.findById(plat.restaurant))) {
            return res.status(400).json({ message: "Ce restaurant n'accepte pas de commandes pour le moment" });
        }

        const panier = await Cart.findOne({ client: req.user._id }) || new Cart({ client: req.user._id });

        // Une commande concerne un seul restaurant
        if (panier.articles.length && String(panier.restaurant) !== String(plat.restaurant)) {
            return res.status(400).json({ message: "Votre panier contient des plats d'un autre restaurant. Videz-le d'abord." });
        }

        panier.restaurant = plat.restaurant;
        const ligne = panier.articles.find(a => String(a.plat) === String(plat._id));
        if (ligne) {
            ligne.quantite += quantite;
        } else {
            panier.articles.push({ plat: plat._id, quantite });
        }

        await panier.save();
        res.status(201).json({ message: 'Plat ajouté au panier' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/cart/items/:platId { quantite } : modifier la quantité
exports.updateItem = async (req, res) => {
    try {
        const quantite = Number(req.body.quantite);
        if (!quantite || quantite < 1) {
            return res.status(400).json({ message: 'La quantité doit être au moins 1' });
        }

        const panier = await Cart.findOne({ client: req.user._id });
        const ligne = panier && panier.articles.find(a => String(a.plat) === req.params.platId);
        if (!ligne) {
            return res.status(404).json({ message: 'Article introuvable dans le panier' });
        }

        ligne.quantite = quantite;
        await panier.save();
        res.json({ message: 'Quantité modifiée' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/cart/items/:platId : retirer un plat
exports.removeItem = async (req, res) => {
    try {
        const panier = await Cart.findOne({ client: req.user._id });
        if (!panier) {
            return res.status(404).json({ message: 'Panier introuvable' });
        }

        panier.articles = panier.articles.filter(a => String(a.plat) !== req.params.platId);
        if (!panier.articles.length) panier.restaurant = null;
        await panier.save();
        res.json({ message: 'Article retiré du panier' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/cart : vider le panier
exports.clearCart = async (req, res) => {
    try {
        await Cart.findOneAndUpdate({ client: req.user._id }, { articles: [], restaurant: null });
        res.json({ message: 'Panier vidé' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
