const mongoose = require('mongoose');

// Module 8 : appel d'offres inversé.
// Le client publie sa demande, les restaurants y répondent par des offres.
const demandeSchema = new mongoose.Schema({
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    titre: { type: String, required: true, minlength: 3, trim: true },
    description: { type: String, required: true },
    nbPersonnes: { type: Number, required: true, min: 1 },
    budget: { type: Number, required: true, min: 1 },
    dateSouhaitee: { type: Date, required: true },
    adresseLivraison: { type: String, required: true },
    statut: { type: String, enum: ['ouverte', 'acceptee', 'annulee'], default: 'ouverte' },
    offreAcceptee: { type: mongoose.Schema.Types.ObjectId, ref: 'Offre', default: null },
    commande: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Demande', demandeSchema);
