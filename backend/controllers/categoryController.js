const Category = require('../models/Category');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');
const { peutGerer } = require('./restaurantController');

// Vérifie que l'utilisateur gère le restaurant indiqué (renvoie un message d'erreur ou null)
const verifierRestaurant = async (user, restaurantId) => {
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return 'Restaurant introuvable';
    if (!peutGerer(user, restaurant)) return 'Ce restaurant ne vous appartient pas';
    return null;
};

// GET /api/categories?restaurant=ID
exports.getCategories = async (req, res) => {
    try {
        const filtre = req.query.restaurant ? { restaurant: req.query.restaurant } : {};
        const categories = await Category.find(filtre).populate('restaurant', 'nom owner').sort({ nom: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/categories/:id
exports.getCategoryById = async (req, res) => {
    try {
        const categorie = await Category.findById(req.params.id);
        if (!categorie) {
            return res.status(404).json({ message: 'Catégorie introuvable' });
        }
        res.json(categorie);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// POST /api/categories
exports.createCategory = async (req, res) => {
    try {
        const erreur = await verifierRestaurant(req.user, req.body.restaurant);
        if (erreur) return res.status(403).json({ message: erreur });

        const categorie = await Category.create(req.body);
        res.status(201).json(categorie);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/categories/:id
exports.updateCategory = async (req, res) => {
    try {
        const categorie = await Category.findById(req.params.id);
        if (!categorie) {
            return res.status(404).json({ message: 'Catégorie introuvable' });
        }
        const erreur = await verifierRestaurant(req.user, req.body.restaurant || categorie.restaurant);
        if (erreur) return res.status(403).json({ message: erreur });

        const modifiee = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json(modifiee);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/categories/:id (refusé si des plats y sont encore rattachés)
exports.deleteCategory = async (req, res) => {
    try {
        const categorie = await Category.findById(req.params.id);
        if (!categorie) {
            return res.status(404).json({ message: 'Catégorie introuvable' });
        }
        const erreur = await verifierRestaurant(req.user, categorie.restaurant);
        if (erreur) return res.status(403).json({ message: erreur });

        if (await Dish.exists({ categorie: categorie._id })) {
            return res.status(400).json({ message: "Supprimez d'abord les plats de cette catégorie" });
        }

        await categorie.deleteOne();
        res.json({ message: 'Catégorie supprimée avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.verifierRestaurant = verifierRestaurant;
