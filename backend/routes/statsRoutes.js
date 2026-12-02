const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/statsController');

router.get('/restaurateur', protect, authorize('restaurateur'), c.statsRestaurateur);
router.get('/admin', protect, authorize('admin'), c.statsAdmin);
router.get('/impact', c.impactGlobal);
router.get('/mon-impact', protect, authorize('client'), c.monImpact);

module.exports = router;
