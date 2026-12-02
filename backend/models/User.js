const mongoose = require('mongoose');

// Module 1 : comptes utilisateurs (client, restaurateur, admin)
const userSchema = new mongoose.Schema({
    nom: { type: String, required: true, trim: true },
    prenom: { type: String, required: true, trim: true },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Adresse email invalide']
    },
    telephone: { type: String, required: true },
    password: { type: String, required: true, minlength: 6 },
    role: {
        type: String,
        enum: ['client', 'restaurateur', 'admin'],
        default: 'client'
    },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Ne jamais renvoyer le mot de passe dans les réponses JSON
userSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.password;
        return ret;
    }
});

module.exports = mongoose.model('User', userSchema);
