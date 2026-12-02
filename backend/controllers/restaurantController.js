const Restaurant = require('../models/Restaurant');
const Category = require('../models/Category');
const Dish = require('../models/Dish');
const Enchere = require('../models/Enchere');
const Offre = require('../models/Offre');
const rechercheRegex = require('../utils/recherche');

// Un restaurateur ne gère que ses restaurants ; l'admin gère tout
const peutGerer = (user, restaurant) =>
    user.role === 'admin' ||
    (!!restaurant && !!restaurant.owner && String(restaurant.owner._id || restaurant.owner) === String(user._id));

// Un restaurant peut vendre s'il est validé par l'admin et ouvert
const peutVendre = (restaurant) => !!restaurant && restaurant.statut === 'valide' && restaurant.isOpen;

// GET /api/restaurants?search=&typeCuisine=&ouvert=true : liste publique
exports.getRestaurants = async (req, res) => {
    try {
        const filtre = { statut: 'valide' };
        if (req.query.search) filtre.nom = rechercheRegex(req.query.search);
        if (req.query.typeCuisine) filtre.typeCuisine = req.query.typeCuisine;
        if (req.query.ouvert === 'true') filtre.isOpen = true;

        const restaurants = await Restaurant.find(filtre).sort({ nom: 1 });
        res.json(restaurants);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/restaurants/gestion : tous pour l'admin, les siens pour le restaurateur
exports.getMesRestaurants = async (req, res) => {
    try {
        const filtre = req.user.role === 'admin' ? {} : { owner: req.user._id };
        const restaurants = await Restaurant.find(filtre)
            .populate('owner', 'nom prenom email')
            .sort({ nom: 1 });
        res.json(restaurants);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/restaurants/:id
exports.getRestaurantById = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id).populate('owner', 'nom prenom');
        if (!restaurant) {
            return res.status(404).json({ message: 'Restaurant introuvable' });
        }
        // Un restaurant suspendu n'est plus visible par le public
        if (restaurant.statut !== 'valide') {
            return res.status(404).json({ message: "Ce restaurant n'est pas disponible pour le moment" });
        }
        res.json(restaurant);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// POST /api/restaurants
exports.createRestaurant = async (req, res) => {
    try {
        const donnees = { ...req.body };
        // Le restaurateur devient propriétaire ; l'admin peut choisir le propriétaire
        if (req.user.role !== 'admin' || !donnees.owner) {
            donnees.owner = req.user._id;
        }
        if (req.user.role !== 'admin') delete donnees.statut;

        const restaurant = await Restaurant.create(donnees);
        res.status(201).json(restaurant);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/restaurants/:id
exports.updateRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            return res.status(404).json({ message: 'Restaurant introuvable' });
        }
        if (!peutGerer(req.user, restaurant)) {
            return res.status(403).json({ message: 'Ce restaurant ne vous appartient pas' });
        }

        const donnees = { ...req.body };
        if (req.user.role !== 'admin') {
            delete donnees.statut; // seul l'admin valide ou suspend
            delete donnees.owner;
        }

        const modifie = await Restaurant.findByIdAndUpdate(req.params.id, donnees, { new: true, runValidators: true });
        res.json(modifie);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/restaurants/:id (supprime aussi ses catégories et ses plats)
exports.deleteRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) {
            return res.status(404).json({ message: 'Restaurant introuvable' });
        }
        if (!peutGerer(req.user, restaurant)) {
            return res.status(403).json({ message: 'Ce restaurant ne vous appartient pas' });
        }

        await Dish.deleteMany({ restaurant: restaurant._id });
        await Category.deleteMany({ restaurant: restaurant._id });
        await Enchere.deleteMany({ restaurant: restaurant._id });
        await Offre.deleteMany({ restaurant: restaurant._id, statut: { $ne: 'acceptee' } });
        await restaurant.deleteOne();
        res.json({ message: 'Restaurant supprimé avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.peutGerer = peutGerer;
exports.peutVendre = peutVendre;
