const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/offreController');

router.use(protect);

router.get('/', c.getOffres);
router.post('/', authorize('restaurateur', 'admin'), c.createOffre);
router.put('/:id', authorize('restaurateur', 'admin'), c.updateOffre);
router.delete('/:id', authorize('restaurateur', 'admin'), c.deleteOffre);
router.post('/:id/accepter', authorize('client'), c.accepterOffre);

module.exports = router;
