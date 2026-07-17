const Livre = require('../models/Livre');

// Créer un livre (admin)
exports.creerLivre = async (req, res) => {
  try {
    const livre = await Livre.create({
      ...req.body,
      exemplairesDisponibles: req.body.exemplairesTotal
    });
    res.status(201).json(livre);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Liste + recherche avancée
exports.listerLivres = async (req, res) => {
  try {
    const { recherche, genre, disponible, page = 1, limite = 10 } = req.query;
    const filtre = {};

    if (recherche) {
      filtre.$text = { $search: recherche };
    }
    if (genre) {
      filtre.genre = genre;
    }
    if (disponible === 'true') {
      filtre.exemplairesDisponibles = { $gt: 0 };
    }

    const livres = await Livre.find(filtre)
      .skip((page - 1) * limite)
      .limit(Number(limite))
      .sort({ createdAt: -1 });

    const total = await Livre.countDocuments(filtre);

    res.json({
      livres,
      total,
      pages: Math.ceil(total / limite),
      pageActuelle: Number(page)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Détail d'un livre
exports.obtenirLivre = async (req, res) => {
  try {
    const livre = await Livre.findById(req.params.id);
    if (!livre) return res.status(404).json({ message: 'Livre introuvable' });
    res.json(livre);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Modifier un livre (admin)
exports.modifierLivre = async (req, res) => {
  try {
    const livre = await Livre.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!livre) return res.status(404).json({ message: 'Livre introuvable' });
    res.json(livre);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Supprimer un livre (admin)
exports.supprimerLivre = async (req, res) => {
  try {
    const livre = await Livre.findByIdAndDelete(req.params.id);
    if (!livre) return res.status(404).json({ message: 'Livre introuvable' });
    res.json({ message: 'Livre supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Liste des genres distincts (pour filtres frontend)
exports.listerGenres = async (req, res) => {
  const genres = await Livre.distinct('genre');
  res.json(genres);
};