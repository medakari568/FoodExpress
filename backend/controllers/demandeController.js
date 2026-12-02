const Demande = require('../models/Demande');
const Offre = require('../models/Offre');

const estProprietaire = (user, demande) => String(demande.client._id || demande.client) === String(user._id);

// GET /api/demandes
// Client : ses demandes. Restaurateur : les demandes ouvertes. Admin : toutes.
exports.getDemandes = async (req, res) => {
    try {
        let filtre = {};
        if (req.user.role === 'client') filtre = { client: req.user._id };
        if (req.user.role === 'restaurateur') filtre = { statut: 'ouverte' };

        const demandes = await Demande.find(filtre)
            .populate('client', 'nom prenom')
            .sort({ createdAt: -1 })
            .lean();

        // Nombre d'offres reçues pour chaque demande
        for (const d of demandes) {
            d.nbOffres = await Offre.countDocuments({ demande: d._id });
        }
        res.json(demandes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/demandes/:id
exports.getDemandeById = async (req, res) => {
    try {
        const demande = await Demande.findById(req.params.id).populate('client', 'nom prenom');
        if (!demande) {
            return res.status(404).json({ message: 'Demande introuvable' });
        }
        if (req.user.role === 'client' && !estProprietaire(req.user, demande)) {
            return res.status(403).json({ message: 'Accès refusé' });
        }
        res.json(demande);
    } catch (error) {
        res.status(400).json({ message: 'Identifiant invalide' });
    }
};

// POST /api/demandes (client)
exports.createDemande = async (req, res) => {
    try {
        const { titre, description, nbPersonnes, budget, dateSouhaitee, adresseLivraison } = req.body;
        if (dateSouhaitee && new Date(dateSouhaitee) < new Date()) {
            return res.status(400).json({ message: 'La date souhaitée doit être dans le futur' });
        }
        const demande = await Demande.create({
            titre, description, nbPersonnes, budget, dateSouhaitee, adresseLivraison,
            client: req.user._id
        });
        res.status(201).json(demande);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// PUT /api/demandes/:id (client, tant que la demande est ouverte)
exports.updateDemande = async (req, res) => {
    try {
        const demande = await Demande.findById(req.params.id);
        if (!demande) {
            return res.status(404).json({ message: 'Demande introuvable' });
        }
        if (!estProprietaire(req.user, demande)) {
            return res.status(403).json({ message: 'Cette demande ne vous appartient pas' });
        }
        if (demande.statut !== 'ouverte') {
            return res.status(400).json({ message: 'Une demande fermée ne peut plus être modifiée' });
        }

        const { titre, description, nbPersonnes, budget, dateSouhaitee, adresseLivraison, statut } = req.body;
        if (statut !== 'annulee' && dateSouhaitee && new Date(dateSouhaitee) < new Date()) {
            return res.status(400).json({ message: 'La date souhaitée doit être dans le futur' });
        }
        Object.assign(demande, { titre, description, nbPersonnes, budget, dateSouhaitee, adresseLivraison });
        if (statut === 'annulee') demande.statut = 'annulee';

        await demande.save();
        res.json(demande);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// DELETE /api/demandes/:id (client propriétaire ou admin) : supprime aussi les offres
exports.deleteDemande = async (req, res) => {
    try {
        const demande = await Demande.findById(req.params.id);
        if (!demande) {
            return res.status(404).json({ message: 'Demande introuvable' });
        }
        if (req.user.role !== 'admin' && !estProprietaire(req.user, demande)) {
            return res.status(403).json({ message: 'Cette demande ne vous appartient pas' });
        }
        if (req.user.role !== 'admin' && demande.statut === 'acceptee') {
            return res.status(400).json({ message: 'Une demande acceptée est devenue une commande' });
        }

        await Offre.deleteMany({ demande: demande._id });
        await demande.deleteOne();
        res.json({ message: 'Demande supprimée avec succès' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
