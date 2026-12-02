const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const c = require('../controllers/demandeController');

router.use(protect);

router.get('/', c.getDemandes);
router.get('/:id', c.getDemandeById);
router.post('/', authorize('client'), c.createDemande);
router.put('/:id', authorize('client'), c.updateDemande);
router.delete('/:id', authorize('client', 'admin'), c.deleteDemande);

module.exports = router;
