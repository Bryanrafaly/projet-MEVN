const Reservation = require('../models/Reservation');
const Livre = require('../models/Livre');
const Notification = require('../models/Notification');

// Créer une réservation
exports.creerReservation = async (req, res) => {
  try {
    const { livreId } = req.body;
    const membreId = req.user.id;

    const livre = await Livre.findById(livreId);
    if (!livre) return res.status(404).json({ message: 'Livre introuvable' });

    if (livre.exemplairesDisponibles > 0) {
      return res.status(400).json({ message: 'Le livre est disponible, inutile de réserver' });
    }

    const dejaReserve = await Reservation.findOne({
      livre: livreId,
      membre: membreId,
      statut: 'active'
    });
    if (dejaReserve) {
      return res.status(400).json({ message: 'Vous avez déjà une réservation active pour ce livre' });
    }

    const nbReservationsActives = await Reservation.countDocuments({
      livre: livreId,
      statut: 'active'
    });

    const reservation = await Reservation.create({
      livre: livreId,
      membre: membreId,
      position: nbReservationsActives + 1
    });

    res.status(201).json(reservation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mes réservations
exports.mesReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ membre: req.user.id })
      .populate('livre')
      .sort({ createdAt: -1 });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Annuler une réservation
exports.annulerReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: 'Réservation introuvable' });

    if (reservation.membre.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    reservation.statut = 'annulee';
    await reservation.save();

    // Réajuster les positions de la file pour ce livre
    await Reservation.updateMany(
      {
        livre: reservation.livre,
        statut: 'active',
        position: { $gt: reservation.position }
      },
      { $inc: { position: -1 } }
    );

    res.json({ message: 'Réservation annulée' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Toutes les réservations d'un livre (admin)
exports.reservationsParLivre = async (req, res) => {
  try {
    const reservations = await Reservation.find({
      livre: req.params.livreId,
      statut: 'active'
    })
      .populate('membre', 'nom email')
      .sort({ position: 1 });
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Fonction interne : à appeler quand un exemplaire se libère (retour d'emprunt)
exports.notifierProchainDansFile = async (livreId) => {
  const prochaine = await Reservation.findOne({
    livre: livreId,
    statut: 'active',
    position: 1
  });

  if (prochaine) {
    prochaine.statut = 'satisfaite';
    await prochaine.save();

    await Notification.create({
      destinataire: prochaine.membre,
      message: `Un exemplaire du livre que vous avez réservé est maintenant disponible.`,
      type: 'livre_disponible'
    });

    // Décale toute la file d'un cran
    await Reservation.updateMany(
      { livre: livreId, statut: 'active', position: { $gt: 1 } },
      { $inc: { position: -1 } }
    );
  }
};