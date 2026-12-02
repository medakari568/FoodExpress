const mongoose = require('mongoose');

// Cycle de vie d'une commande
const STATUTS = ['en_attente', 'acceptee', 'en_preparation', 'en_livraison', 'livree', 'annulee'];

// Module 5 : commandes. Le nom et le prix des plats sont copiés dans les
// articles pour que l'historique ne change pas si le menu est modifié.
const orderSchema = new mongoose.Schema({
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    articles: {
        type: [{
            plat: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish' },
            nom: { type: String, required: true },
            quantite: { type: Number, required: true, min: 1 },
            prixUnitaire: { type: Number, required: true }
        }],
        validate: [a => a.length > 0, 'La commande doit contenir au moins un article']
    },
    adresseLivraison: { type: String, required: true },
    remarque: { type: String, default: '' },
    modePaiement: { type: String, enum: ['livraison', 'en_ligne'], default: 'livraison' },
    sousTotal: { type: Number, required: true },
    fraisLivraison: { type: Number, required: true },
    total: { type: Number, required: true },
    statut: { type: String, enum: STATUTS, default: 'en_attente' },
    // Origine de la commande : menu classique, appel d'offres ou enchère anti-gaspi
    source: { type: String, enum: ['menu', 'appel_offres', 'enchere'], default: 'menu' },
    // Enchère anti-gaspi : somme économisée par rapport au prix de départ
    economie: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
module.exports.STATUTS = STATUTS;
