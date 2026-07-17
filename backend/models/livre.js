const mongoose = require('mongoose');

const livreSchema = new mongoose.Schema({
  titre: { type: String, required: true, trim: true },
  auteur: { type: String, required: true, trim: true },
  isbn: { type: String, unique: true, sparse: true },
  genre: { type: String, required: true },
  description: { type: String },
  exemplairesTotal: { type: Number, required: true, default: 1 },
  exemplairesDisponibles: { type: Number, required: true, default: 1 },
  couverture: { type: String }, // URL image
  anneePublication: { type: Number }
}, { timestamps: true });

// Index pour recherche textuelle avancée
livreSchema.index({ titre: 'text', auteur: 'text', genre: 'text' });

module.exports = mongoose.model('Livre', livreSchema);