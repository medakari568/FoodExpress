const mongoose = require('mongoose');

// Module 9 : enchère inversée anti-gaspillage.
// Le prix d'un plat invendu baisse automatiquement jusqu'à un prix plancher.
const enchereSchema = new mongoose.Schema({
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    plat: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish', required: true },
    prixDepart: { type: Number, required: true, min: 1 },
    prixPlancher: { type: Number, required: true, min: 0.5 },
    baisse: { type: Number, required: true, min: 0.1 },            // DT retirés à chaque palier
    intervalleMinutes: { type: Number, required: true, min: 1 },   // durée d'un palier
    quantite: { type: Number, required: true, min: 0 },            // portions restantes
    debut: { type: Date, default: Date.now },
    statut: { type: String, enum: ['active', 'terminee'], default: 'active' }
}, { timestamps: true });

// Prix actuel, calculé par le serveur (jamais envoyé par Angular)
enchereSchema.methods.prixActuel = function (maintenant = new Date()) {
    const minutes = Math.max(0, (maintenant - this.debut) / 60000);
    const paliers = Math.floor(minutes / this.intervalleMinutes);
    const prix = this.prixDepart - paliers * this.baisse;
    return Math.max(this.prixPlancher, Math.round(prix * 100) / 100);
};

enchereSchema.set('toJSON', {
    transform: (doc, ret) => {
        ret.prixActuel = doc.prixActuel();
        return ret;
    }
});

module.exports = mongoose.model('Enchere', enchereSchema);
