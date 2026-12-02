const mongoose = require('mongoose');

// Module 2 : restaurants (owner = référence vers le restaurateur)
const restaurantSchema = new mongoose.Schema({
    nom: { type: String, required: true, minlength: 2, trim: true },
    description: { type: String, required: true },
    adresse: { type: String, required: true },
    typeCuisine: {
        type: String,
        required: true,
        enum: ['Pizza', 'Fast-food', 'Tunisien', 'Italien', 'Asiatique', 'Pâtisserie']
    },
    image: { type: String, default: '/images/defaut-restaurant.svg' },
    fraisLivraison: { type: Number, required: true, min: 0 },
    horaires: { type: String, required: true },
    isOpen: { type: Boolean, default: true },
    // Validation / suspension par l'administrateur
    statut: { type: String, enum: ['valide', 'suspendu'], default: 'valide' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
