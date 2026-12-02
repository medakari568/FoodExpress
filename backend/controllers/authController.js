const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const genererToken = (user) =>
    jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

// POST /api/auth/register : inscription (rôle client par défaut)
exports.register = async (req, res) => {
    try {
        const { nom, prenom, email, telephone, password, confirmation } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
        }
        if (password !== confirmation) {
            return res.status(400).json({ message: 'La confirmation ne correspond pas au mot de passe' });
        }
        if (await User.findOne({ email: (email || '').toLowerCase() })) {
            return res.status(400).json({ message: 'Cet email est déjà utilisé' });
        }

        const user = await User.create({
            nom, prenom, email, telephone,
            password: await bcrypt.hash(password, 10),
            role: 'client'
        });

        res.status(201).json({ token: genererToken(user), user });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// POST /api/auth/login : connexion
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: (email || '').toLowerCase() });

        if (!user || !(await bcrypt.compare(password || '', user.password))) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
        }
        if (!user.isActive) {
            return res.status(403).json({ message: 'Votre compte a été désactivé' });
        }

        res.json({ token: genererToken(user), user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/auth/me : profil de l'utilisateur connecté
exports.getProfil = (req, res) => {
    res.json(req.user);
};

// PUT /api/auth/me : modifier nom, prénom, téléphone (et mot de passe si fourni)
exports.updateProfil = async (req, res) => {
    try {
        const { nom, prenom, telephone, password } = req.body;
        const user = req.user;

        user.nom = nom ?? user.nom;
        user.prenom = prenom ?? user.prenom;
        user.telephone = telephone ?? user.telephone;

        if (password) {
            if (password.length < 6) {
                return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
            }
            user.password = await bcrypt.hash(password, 10);
        }

        await user.save();
        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
