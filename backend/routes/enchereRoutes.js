const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/enchereController');

const gerant = [protect, authorize('restaurateur', 'admin')];

router.get('/', c.getEncheres);
router.get('/gestion', gerant, c.getMesEncheres);
router.get('/:id', c.getEnchereById);
router.post('/', gerant, c.createEnchere);
router.put('/:id', gerant, c.updateEnchere);
router.delete('/:id', gerant, c.deleteEnchere);
router.post('/:id/acheter', protect, authorize('client'), c.acheter);

module.exports = router;
