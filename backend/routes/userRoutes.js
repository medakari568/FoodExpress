const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/userController');

// Toutes les routes utilisateurs sont réservées à l'administrateur
router.use(protect, authorize('admin'));

router.get('/', c.getUsers);
router.get('/:id', c.getUserById);
router.post('/', c.createUser);
router.put('/:id', c.updateUser);
router.delete('/:id', c.deleteUser);

module.exports = router;
