const mongoose = require('mongoose');

// Module 3 : plats proposés par un restaurant
const dishSchema = new mongoose.Schema({
    nom: { type: String, required: true, minlength: 2, trim: true },
    description: { type: String, required: true },
    prix: { type: Number, required: true, min: 0.01 },
    image: { type: String, default: '/images/defaut-plat.svg' },
    disponible: { type: Boolean, default: true },
    categorie: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Dish', dishSchema);
