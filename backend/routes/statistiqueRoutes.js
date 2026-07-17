const express = require('express');
const router = express.Router();
const {
  dashboard,
  livresPlusEmpruntes,
  membresPlusActifs,
  repartitionParGenre,
  evolutionEmprunts
} = require('../controllers/statistiqueController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/dashboard', protect, adminOnly, dashboard);
router.get('/livres-populaires', protect, adminOnly, livresPlusEmpruntes);
router.get('/membres-actifs', protect, adminOnly, membresPlusActifs);
router.get('/repartition-genres', protect, adminOnly, repartitionParGenre);
router.get('/evolution-emprunts', protect, adminOnly, evolutionEmprunts);

module.exports = router;