const Notification = require('../models/Notification');

// Mes notifications (membre connecté)
exports.mesNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ destinataire: req.user.id })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Toutes les notifications (admin, utile pour debug)
exports.toutesLesNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate('destinataire', 'nom email')
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Marquer une notification comme lue
exports.marquerCommeLue = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) return res.status(404).json({ message: 'Notification introuvable' });

    if (notification.destinataire.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    notification.lue = true;
    await notification.save();
    res.json(notification);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Marquer toutes mes notifications comme lues
exports.marquerToutesCommeLues = async (req, res) => {
  try {
    await Notification.updateMany(
      { destinataire: req.user.id, lue: false },
      { $set: { lue: true } }
    );
    res.json({ message: 'Toutes les notifications ont été marquées comme lues' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Compter les notifications non lues (utile pour badge frontend)
exports.compterNonLues = async (req, res) => {
  try {
    const count = await Notification.countDocuments({ destinataire: req.user.id, lue: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};