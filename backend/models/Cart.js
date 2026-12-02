const mongoose = require('mongoose');

// Module 4 : panier du client (un seul panier par client, conservé en base)
const cartSchema = new mongoose.Schema({
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', default: null },
    articles: [{
        plat: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish', required: true },
        quantite: { type: Number, required: true, min: 1 }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
