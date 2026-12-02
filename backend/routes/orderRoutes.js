const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/orderController');

router.use(protect);

router.post('/', authorize('client'), c.createOrder);
router.get('/my-orders', authorize('client'), c.getMyOrders);
router.get('/restaurant', authorize('restaurateur', 'admin'), c.getRestaurantOrders);
router.get('/:id', c.getOrderById);
router.put('/:id/status', c.updateStatus);
router.delete('/:id', authorize('admin'), c.deleteOrder);

module.exports = router;
