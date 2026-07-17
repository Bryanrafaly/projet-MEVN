const express = require('express');
const router = express.Router();
const {
  creerEmprunt,
  retournerEmprunt,
  mesEmprunts,
  listerTousEmprunts,
  marquerRetards
} = require('../controllers/empruntController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, creerEmprunt);
router.put('/:id/retour', protect, retournerEmprunt);
router.get('/mes-emprunts', protect, mesEmprunts);
router.get('/', protect, adminOnly, listerTousEmprunts);
router.post('/marquer-retards', protect, adminOnly, marquerRetards);

module.exports = router;