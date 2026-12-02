const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Vérifie le token JWT envoyé dans l'en-tête "Authorization: Bearer <token>"
const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;

        if (!token) {
            return res.status(401).json({ message: 'Vous devez être connecté' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ message: 'Utilisateur introuvable' });
        }
        if (!user.isActive) {
            return res.status(403).json({ message: 'Compte désactivé' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token invalide ou expiré' });
    }
};

module.exports = protect;
