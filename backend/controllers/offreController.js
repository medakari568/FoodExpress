const Offre = require('../models/Offre');
const Demande = require('../models/Demande');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const { peutGerer, peutVendre } = require('./restaurantController');

// GET /api/offres?demande=ID
// Client : les offres reçues sur sa demande. Restaurateur : ses propres offres. Admin : toutes.
exports.getOffres = async (req, res) => {
    try {
        const filtre = {};
        if (req.query.demande) filtre.demande = req.query.demande;

        if (req.user.role === 'client') {
            const demande = await Demande.findById(req.query.demande);
            if (!demande || String(demande.client) !== String(req.user._id)) {
                return res.status(403).json({ message: 'Accès refusé' });
            }
        }
        if (req.user.role === 'restaurateur') {
            const restaurants = await Restaurant.find({ owner: req.user._id }).select('_id');
            filtre.restaurant = { $in: restaurants.map(r => r._id) };
        }

        const offres = await Offre.find(filtre)
            .populate('restaurant', 'nom image typeCuisine fraisLivraison')
            .populate('demande', 'titre statut budget')
            .sort({ prix: 1 });
        res.json(offres);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /api/offres (restaurateur) : répondre à une demande ouverte
exports.createOffre = async (req, res) => {
    try {
        const { demande: demandeId, restaurant: restaurantId, prix, delai, message } = req.body;

        const demande = await Demande.findById(demandeId);
        if (!demande || demande.statut !== 'ouverte') {
            return res.status(400).json({ message: "Cette demande n'accepte plus d'offres" });
        }
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant || !peutGerer(req.user, restaurant)) {
            return res.status(403).json({ message: 'Ce restaurant ne vous appartient pas' });
        }
        if (restaurant.statut !== 'valide') {
            return res.status(400).json({ message: 'Ce restaurant est suspendu : il ne peut pas faire d\'offre' });
        }

        const offre = await Offre.create({ demande: demandeId, restaurant: restaurantId, prix, delai, message });
        res.status(201).json(offre);
    } catch (error) {
        const msg = error.code === 11000 ? 'Ce restaurant a déjà fait une offre sur cette demande' : error.message;
        res.status(400).json({ message: msg });
    }
};

// Charge une offre et vérifie que l'utilisateur gère son restaurant
const chargerOffreGeree = async (req, res) => {
    const offre = await Offre.findById(req.params.id).populate('restaurant');
    if (!offre) {
        res.status(404).json({ message: 'Offre introuvable' });
        return null;
    }
    if (!peutGerer(req.user, offre.restaurant)) {
        res.status(403).json({ message: 'Cette offre ne vous appartient pas' });
        return null;
    }
    return offre;
};

// PUT /api/offres/:id (restaurateur) : modifier son offre tant qu'elle est en attente
exports.updateOffre = async (req, res) => {
    try {
        const offre = await chargerOffreGeree(req, res);
        if (!offre) return;
        if (offre.statut !== 'en_attente') {
            return res.status(400).json({ message: 'Cette offre ne peut plus être modifiée' });
        }

        const { prix, delai, message } = req.body;
        Object.assign(offre, { prix, delai, message });
        await offre.save();
        res.json(offre);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/offres/:id (restaurateur) : retirer son offre
exports.deleteOffre = async (req, res) => {
    try {
        const offre = await chargerOffreGeree(req, res);
        if (!offre) return;
        if (offre.statut === 'acceptee') {
            return res.status(400).json({ message: 'Une offre acceptée ne peut plus être retirée' });
        }
        await offre.deleteOne();
        res.json({ message: 'Offre retirée avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// POST /api/offres/:id/accepter (client) : l'offre choisie devient une commande
exports.accepterOffre = async (req, res) => {
    try {
        const offre = await Offre.findById(req.params.id).populate('restaurant');
        if (!offre) {
            return res.status(404).json({ message: 'Offre introuvable' });
        }
        const demande = await Demande.findById(offre.demande);
        if (!demande || String(demande.client) !== String(req.user._id)) {
            return res.status(403).json({ message: 'Cette demande ne vous appartient pas' });
        }
        if (demande.statut !== 'ouverte') {
            return res.status(400).json({ message: 'Cette demande est déjà fermée' });
        }
        if (!offre.restaurant || offre.restaurant.statut !== 'valide') {
            return res.status(400).json({ message: "Ce restaurant n'accepte plus de commandes" });
        }

        // Création de la commande : le prix vient de l'offre enregistrée en base
        const fraisLivraison = offre.restaurant.fraisLivraison;
        const commande = await Order.create({
            client: req.user._id,
            restaurant: offre.restaurant._id,
            articles: [{ nom: `${demande.titre} (${demande.nbPersonnes} pers.)`, quantite: 1, prixUnitaire: offre.prix }],
            adresseLivraison: demande.adresseLivraison,
            remarque: `Appel d'offres pour le ${demande.dateSouhaitee.toLocaleString('fr-FR')} : ${offre.message}`,
            modePaiement: 'livraison',
            sousTotal: offre.prix,
            fraisLivraison,
            total: offre.prix + fraisLivraison,
            source: 'appel_offres'
        });

        // L'offre choisie est acceptée, les autres sont refusées
        offre.statut = 'acceptee';
        await offre.save();
        await Offre.updateMany({ demande: demande._id, _id: { $ne: offre._id } }, { statut: 'refusee' });

        demande.statut = 'acceptee';
        demande.offreAcceptee = offre._id;
        demande.commande = commande._id;
        await demande.save();

        res.status(201).json(commande);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
