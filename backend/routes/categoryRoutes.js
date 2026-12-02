const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/categoryController');

const gerant = [protect, authorize('restaurateur', 'admin')];

router.get('/', c.getCategories);
router.get('/:id', c.getCategoryById);
router.post('/', gerant, c.createCategory);
router.put('/:id', gerant, c.updateCategory);
router.delete('/:id', gerant, c.deleteCategory);

module.exports = router;
