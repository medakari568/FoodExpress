const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/restaurantController');

const gerant = [protect, authorize('restaurateur', 'admin')];

router.get('/', c.getRestaurants);
router.get('/gestion', gerant, c.getMesRestaurants);
router.get('/:id', c.getRestaurantById);
router.post('/', gerant, c.createRestaurant);
router.put('/:id', gerant, c.updateRestaurant);
router.delete('/:id', gerant, c.deleteRestaurant);

module.exports = router;
