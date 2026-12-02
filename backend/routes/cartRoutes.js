const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/cartController');

// Le panier appartient au client connecté
router.use(protect, authorize('client'));

router.get('/', c.getCart);
router.post('/items', c.addItem);
router.put('/items/:platId', c.updateItem);
router.delete('/items/:platId', c.removeItem);
router.delete('/', c.clearCart);

module.exports = router;
