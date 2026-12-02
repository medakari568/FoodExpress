const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const rechercheRegex = require('../utils/recherche');

// GET /api/users?search=... : liste des utilisateurs (admin)
exports.getUsers = async (req, res) => {
    try {
        const filtre = {};
        if (req.query.search) {
            const regex = rechercheRegex(req.query.search);
            filtre.$or = [{ nom: regex }, { prenom: regex }, { email: regex }];
        }
        const users = await User.find(filtre).sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/users/:id
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json(user);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// POST /api/users : l'admin crée un compte (ex : un restaurateur)
exports.createUser = async (req, res) => {
    try {
        if (!req.body.password || req.body.password.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
        }
        const user = await User.create({
            ...req.body,
            password: await bcrypt.hash(req.body.password, 10)
        });
        res.status(201).json(user);
    } catch (error) {
        const message = error.code === 11000 ? 'Cet email est déjà utilisé' : error.message;
        res.status(400).json({ message });
    }
};

// PUT /api/users/:id : modifier un compte, changer son rôle, activer / désactiver
exports.updateUser = async (req, res) => {
    try {
        const donnees = { ...req.body };
        if (donnees.password && donnees.password.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
        }
        if (donnees.password) {
            donnees.password = await bcrypt.hash(donnees.password, 10);
        } else {
            delete donnees.password;
        }

        const user = await User.findByIdAndUpdate(req.params.id, donnees, { new: true, runValidators: true });
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res) => {
    try {
        if (req.params.id === String(req.user._id)) {
            return res.status(400).json({ message: 'Vous ne pouvez pas supprimer votre propre compte' });
        }
        // Un restaurant ne doit jamais se retrouver sans propriétaire
        const nbRestaurants = await Restaurant.countDocuments({ owner: req.params.id });
        if (nbRestaurants > 0) {
            return res.status(400).json({
                message: `Ce restaurateur possède ${nbRestaurants} restaurant(s) : supprimez-les ou désactivez plutôt son compte`
            });
        }
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable' });
        }
        res.json({ message: 'Utilisateur supprimé avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
