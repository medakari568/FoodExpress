// Autorise seulement les rôles indiqués, ex : authorize('admin', 'restaurateur')
const authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Accès refusé pour ce rôle' });
    }
    next();
};

module.exports = authorize;
