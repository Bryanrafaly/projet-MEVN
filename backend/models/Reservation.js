const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  livre: { type: mongoose.Schema.Types.ObjectId, ref: 'Livre', required: true },
  membre: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dateReservation: { type: Date, default: Date.now },
  statut: { type: String, enum: ['active', 'satisfaite', 'annulee'], default: 'active' },
  position: { type: Number } // position dans la file d'attente
}, { timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);