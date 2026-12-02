const mongoose = require('mongoose');

// Module 8 : offre d'un restaurant en réponse à une demande de client
const offreSchema = new mongoose.Schema({
    demande: { type: mongoose.Schema.Types.ObjectId, ref: 'Demande', required: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    prix: { type: Number, required: true, min: 1 },
    delai: { type: String, required: true },
    message: { type: String, required: true },
    statut: { type: String, enum: ['en_attente', 'acceptee', 'refusee'], default: 'en_attente' }
}, { timestamps: true });

// Un restaurant ne fait qu'une seule offre par demande
offreSchema.index({ demande: 1, restaurant: 1 }, { unique: true });

module.exports = mongoose.model('Offre', offreSchema);
