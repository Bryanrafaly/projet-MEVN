const mongoose = require('mongoose');

const empruntSchema = new mongoose.Schema({
  livre: { type: mongoose.Schema.Types.ObjectId, ref: 'Livre', required: true },
  membre: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dateEmprunt: { type: Date, default: Date.now },
  dateLimite: { type: Date, required: true },
  dateRetour: { type: Date, default: null },
  statut: { type: String, enum: ['en_cours', 'retourne', 'en_retard'], default: 'en_cours' },
  penalite: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Emprunt', empruntSchema);