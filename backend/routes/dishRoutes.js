const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/dishController');

const gerant = [protect, authorize('restaurateur', 'admin')];

router.get('/', c.getDishes);
router.get('/:id', c.getDishById);
router.post('/', gerant, c.createDish);
router.put('/:id', gerant, c.updateDish);
router.delete('/:id', gerant, c.deleteDish);

module.exports = router;
