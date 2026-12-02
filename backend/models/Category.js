const mongoose = require('mongoose');

// Module 3 : catégories de plats d'un restaurant (Entrées, Pizzas, Boissons...)
const categorySchema = new mongoose.Schema({
    nom: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
