const Livre = require('../models/Livre');
const Emprunt = require('../models/Emprunt');
const Reservation = require('../models/Reservation');
const User = require('../models/User');

// Vue d'ensemble du dashboard
exports.dashboard = async (req, res) => {
  try {
    const [
      totalLivres,
      totalExemplaires,
      totalMembres,
      empruntsEnCours,
      empruntsEnRetard,
      reservationsActives
    ] = await Promise.all([
      Livre.countDocuments(),
      Livre.aggregate([{ $group: { _id: null, total: { $sum: '$exemplairesTotal' } } }]),
      User.countDocuments({ role: 'membre' }),
      Emprunt.countDocuments({ statut: 'en_cours' }),
      Emprunt.countDocuments({ statut: 'en_retard' }),
      Reservation.countDocuments({ statut: 'active' })
    ]);

    res.json({
      totalLivres,
      totalExemplaires: totalExemplaires[0]?.total || 0,
      totalMembres,
      empruntsEnCours,
      empruntsEnRetard,
      reservationsActives
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Top livres les plus empruntés
exports.livresPlusEmpruntes = async (req, res) => {
  try {
    const limite = Number(req.query.limite) || 5;

    const resultats = await Emprunt.aggregate([
      { $group: { _id: '$livre', nombreEmprunts: { $sum: 1 } } },
      { $sort: { nombreEmprunts: -1 } },
      { $limit: limite },
      {
        $lookup: {
          from: 'livres',
          localField: '_id',
          foreignField: '_id',
          as: 'livre'
        }
      },
      { $unwind: '$livre' },
      {
        $project: {
          _id: 0,
          livreId: '$livre._id',
          titre: '$livre.titre',
          auteur: '$livre.auteur',
          nombreEmprunts: 1
        }
      }
    ]);

    res.json(resultats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Membres les plus actifs
exports.membresPlusActifs = async (req, res) => {
  try {
    const limite = Number(req.query.limite) || 5;

    const resultats = await Emprunt.aggregate([
      { $group: { _id: '$membre', nombreEmprunts: { $sum: 1 } } },
      { $sort: { nombreEmprunts: -1 } },
      { $limit: limite },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'membre'
        }
      },
      { $unwind: '$membre' },
      {
        $project: {
          _id: 0,
          membreId: '$membre._id',
          nom: '$membre.nom',
          email: '$membre.email',
          nombreEmprunts: 1
        }
      }
    ]);

    res.json(resultats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Répartition des livres par genre
exports.repartitionParGenre = async (req, res) => {
  try {
    const resultats = await Livre.aggregate([
      { $group: { _id: '$genre', total: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);
    res.json(resultats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Évolution des emprunts sur les 30 derniers jours (pour un graphique)
exports.evolutionEmprunts = async (req, res) => {
  try {
    const ilYa30Jours = new Date();
    ilYa30Jours.setDate(ilYa30Jours.getDate() - 30);

    const resultats = await Emprunt.aggregate([
      { $match: { dateEmprunt: { $gte: ilYa30Jours } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$dateEmprunt' } },
          total: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(resultats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};