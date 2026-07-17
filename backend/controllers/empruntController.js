const Emprunt = require('../models/Emprunt');
const Livre = require('../models/Livre');
const Notification = require('../models/Notification');
const { notifierProchainDansFile } = require('./reservationController');

const DUREE_EMPRUNT_JOURS = 14;
const PENALITE_PAR_JOUR = 100; // unité monétaire au choix

// Créer un emprunt
exports.creerEmprunt = async (req, res) => {
  try {
    const { livreId } = req.body;
    const membreId = req.user.id;

    const livre = await Livre.findById(livreId);
    if (!livre) return res.status(404).json({ message: 'Livre introuvable' });
    if (livre.exemplairesDisponibles < 1) {
      return res.status(400).json({ message: 'Aucun exemplaire disponible' });
    }

    const dejaEmprunte = await Emprunt.findOne({
      livre: livreId,
      membre: membreId,
      statut: { $in: ['en_cours', 'en_retard'] }
    });
    if (dejaEmprunte) {
      return res.status(400).json({ message: 'Vous avez déjà emprunté ce livre' });
    }

    const dateLimite = new Date();
    dateLimite.setDate(dateLimite.getDate() + DUREE_EMPRUNT_JOURS);

    const emprunt = await Emprunt.create({
      livre: livreId,
      membre: membreId,
      dateLimite
    });

    livre.exemplairesDisponibles -= 1;
    await livre.save();

    res.status(201).json(emprunt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Retourner un livre
exports.retournerEmprunt = async (req, res) => {
  try {
    const emprunt = await Emprunt.findById(req.params.id).populate('livre');
    if (!emprunt) return res.status(404).json({ message: 'Emprunt introuvable' });
    if (emprunt.statut === 'retourne') {
      return res.status(400).json({ message: 'Déjà retourné' });
    }

    const maintenant = new Date();
    let penalite = 0;
    if (maintenant > emprunt.dateLimite) {
      const joursRetard = Math.ceil((maintenant - emprunt.dateLimite) / (1000 * 60 * 60 * 24));
      penalite = joursRetard * PENALITE_PAR_JOUR;
    }

    emprunt.statut = 'retourne';
    emprunt.dateRetour = maintenant;
    emprunt.penalite = penalite;
    await emprunt.save();

    const livre = await Livre.findById(emprunt.livre._id);
    livre.exemplairesDisponibles += 1;
    await livre.save();

    // Notifier le premier de la file de réservation, s'il y en a
    await notifierProchainDansFile(livre._id);

    res.json(emprunt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Mes emprunts (membre connecté)
exports.mesEmprunts = async (req, res) => {
  try {
    const emprunts = await Emprunt.find({ membre: req.user.id })
      .populate('livre')
      .sort({ createdAt: -1 });
    res.json(emprunts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tous les emprunts (admin)
exports.listerTousEmprunts = async (req, res) => {
  try {
    const { statut } = req.query;
    const filtre = statut ? { statut } : {};
    const emprunts = await Emprunt.find(filtre)
      .populate('livre')
      .populate('membre', 'nom email')
      .sort({ createdAt: -1 });
    res.json(emprunts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Marquer les emprunts en retard (à appeler via une tâche planifiée ou un endroit admin)
exports.marquerRetards = async (req, res) => {
  try {
    const maintenant = new Date();
    const enRetard = await Emprunt.find({
      statut: 'en_cours',
      dateLimite: { $lt: maintenant }
    });

    for (const emp of enRetard) {
      emp.statut = 'en_retard';
      await emp.save();
      await Notification.create({
        destinataire: emp.membre,
        message: `Votre emprunt est en retard, merci de retourner le livre rapidement.`,
        type: 'retard'
      });
    }

    res.json({ message: `${enRetard.length} emprunt(s) marqué(s) en retard` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};