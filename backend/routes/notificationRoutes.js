const express = require('express');
const router = express.Router();
const {
  mesNotifications,
  toutesLesNotifications,
  marquerCommeLue,
  marquerToutesCommeLues,
  compterNonLues
} = require('../controllers/notificationController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/mes-notifications', protect, mesNotifications);
router.get('/non-lues', protect, compterNonLues);
router.put('/:id/lue', protect, marquerCommeLue);
router.put('/marquer-toutes-lues', protect, marquerToutesCommeLues);
router.get('/', protect, adminOnly, toutesLesNotifications);

module.exports = router;