const express = require('express');
const router = express.Router();
const {
  creerLivre,
  listerLivres,
  obtenirLivre,
  modifierLivre,
  supprimerLivre,
  listerGenres
} = require('../controllers/livreController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', listerLivres);
router.get('/genres', listerGenres);
router.get('/:id', obtenirLivre);
router.post('/', protect, adminOnly, creerLivre);
router.put('/:id', protect, adminOnly, modifierLivre);
router.delete('/:id', protect, adminOnly, supprimerLivre);

module.exports = router;