const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const c = require('../controllers/authController');

router.post('/register', c.register);
router.post('/login', c.login);
router.get('/me', protect, c.getProfil);
router.put('/me', protect, c.updateProfil);

module.exports = router;
