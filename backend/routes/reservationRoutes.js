const express = require('express');
const router = express.Router();
const {
  creerReservation,
  mesReservations,
  annulerReservation,
  reservationsParLivre
} = require('../controllers/reservationController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, creerReservation);
router.get('/mes-reservations', protect, mesReservations);
router.put('/:id/annuler', protect, annulerReservation);
router.get('/livre/:livreId', protect, adminOnly, reservationsParLivre);

module.exports = router;