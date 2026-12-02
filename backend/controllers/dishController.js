const Dish = require('../models/Dish');
const Category = require('../models/Category');
const Enchere = require('../models/Enchere');
const { verifierRestaurant } = require('./categoryController');

// GET /api/dishes?restaurant=ID&categorie=ID
exports.getDishes = async (req, res) => {
    try {
        const filtre = {};
        if (req.query.restaurant) filtre.restaurant = req.query.restaurant;
        if (req.query.categorie) filtre.categorie = req.query.categorie;

        const plats = await Dish.find(filtre)
            .populate('categorie', 'nom')
            .populate('restaurant', 'nom')
            .sort({ nom: 1 });
        res.json(plats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/dishes/:id
exports.getDishById = async (req, res) => {
    try {
        const plat = await Dish.findById(req.params.id);
        if (!plat) {
            return res.status(404).json({ message: 'Plat introuvable' });
        }
        res.json(plat);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// La catégorie choisie doit appartenir au même restaurant que le plat
const verifierCategorie = async (categorieId, restaurantId) => {
    const categorie = await Category.findById(categorieId);
    return categorie && String(categorie.restaurant) === String(restaurantId);
};

// POST /api/dishes
exports.createDish = async (req, res) => {
    try {
        const erreur = await verifierRestaurant(req.user, req.body.restaurant);
        if (erreur) return res.status(403).json({ message: erreur });
        if (!(await verifierCategorie(req.body.categorie, req.body.restaurant))) {
            return res.status(400).json({ message: "Cette catégorie n'appartient pas à ce restaurant" });
        }

        const plat = await Dish.create(req.body);
        res.status(201).json(plat);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/dishes/:id (prix, disponibilité, catégorie...)
exports.updateDish = async (req, res) => {
    try {
        const plat = await Dish.findById(req.params.id);
        if (!plat) {
            return res.status(404).json({ message: 'Plat introuvable' });
        }
        const restaurantId = req.body.restaurant || plat.restaurant;
        const erreur = await verifierRestaurant(req.user, restaurantId);
        if (erreur) return res.status(403).json({ message: erreur });
        if (!(await verifierCategorie(req.body.categorie || plat.categorie, restaurantId))) {
            return res.status(400).json({ message: "Cette catégorie n'appartient pas à ce restaurant" });
        }

        const modifie = await Dish.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        res.json(modifie);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/dishes/:id
exports.deleteDish = async (req, res) => {
    try {
        const plat = await Dish.findById(req.params.id);
        if (!plat) {
            return res.status(404).json({ message: 'Plat introuvable' });
        }
        const erreur = await verifierRestaurant(req.user, plat.restaurant);
        if (erreur) return res.status(403).json({ message: erreur });

        // Ses enchères anti-gaspi disparaissent avec lui
        await Enchere.deleteMany({ plat: plat._id });
        await plat.deleteOne();
        res.json({ message: 'Plat supprimé avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
