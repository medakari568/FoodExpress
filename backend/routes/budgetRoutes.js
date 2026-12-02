const express = require('express');
const router = express.Router();
const c = require('../controllers/budgetController');

// Public : tout le monde peut chercher un repas selon son budget
router.get('/', c.proposerCombinaisons);

module.exports = router;
