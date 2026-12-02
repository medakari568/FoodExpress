const Order = require('../models/Order');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

// Calcule les statistiques à partir d'une liste de commandes
const calculer = (commandes) => {
    const nonAnnulees = commandes.filter(c => c.statut !== 'annulee');

    // Plats les plus commandés (quantités cumulées)
    const compteur = {};
    nonAnnulees.forEach(c => c.articles.forEach(a => {
        compteur[a.nom] = (compteur[a.nom] || 0) + a.quantite;
    }));
    const platsPopulaires = Object.entries(compteur)
        .map(([nom, quantite]) => ({ nom, quantite }))
        .sort((a, b) => b.quantite - a.quantite)
        .slice(0, 5);

    return {
        totalCommandes: commandes.length,
        enAttente: commandes.filter(c => c.statut === 'en_attente').length,
        acceptees: commandes.filter(c => c.statut === 'acceptee').length,
        livrees: commandes.filter(c => c.statut === 'livree').length,
        // Chiffre d'affaires : commandes livrées uniquement
        chiffreAffaires: commandes.filter(c => c.statut === 'livree').reduce((s, c) => s + c.total, 0),
        platsPopulaires
    };
};

// GET /api/stats/restaurateur : module 6, tableau de bord du restaurateur
exports.statsRestaurateur = async (req, res) => {
    try {
        const restaurants = await Restaurant.find({ owner: req.user._id }).select('_id');
        const commandes = await Order.find({ restaurant: { $in: restaurants.map(r => r._id) } });
        res.json({ nombreRestaurants: restaurants.length, ...calculer(commandes) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Impact anti-gaspillage d'une liste de commandes issues des enchères
// (on compte en moyenne 0,4 kg de nourriture par repas sauvé)
const KG_PAR_REPAS = 0.4;
const calculerImpact = (commandes) => {
    const repasSauves = commandes.length;
    return {
        repasSauves,
        kgSauves: Math.round(repasSauves * KG_PAR_REPAS * 10) / 10,
        economies: Math.round(commandes.reduce((s, c) => s + (c.economie || 0), 0) * 100) / 100
    };
};
const FILTRE_ANTI_GASPI = { source: 'enchere', statut: { $ne: 'annulee' } };

// GET /api/stats/impact : compteur global, affiché sur la page d'accueil (public)
exports.impactGlobal = async (req, res) => {
    try {
        const commandes = await Order.find(FILTRE_ANTI_GASPI).select('economie');
        res.json(calculerImpact(commandes));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/stats/mon-impact : impact personnel du client connecté
exports.monImpact = async (req, res) => {
    try {
        const commandes = await Order.find({ ...FILTRE_ANTI_GASPI, client: req.user._id }).select('economie');
        res.json(calculerImpact(commandes));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/stats/admin : module 7, statistiques générales
exports.statsAdmin = async (req, res) => {
    try {
        const commandes = await Order.find();
        res.json({
            nombreClients: await User.countDocuments({ role: 'client' }),
            nombreRestaurateurs: await User.countDocuments({ role: 'restaurateur' }),
            nombreRestaurants: await Restaurant.countDocuments(),
            ...calculer(commandes)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
