require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connecté'))
  .catch(err => console.error('Erreur MongoDB:', err));

app.get('/api/health', (req, res) => res.json({ status: 'OK' }));

const PORT = process.env.PORT || 5000;
app.use('/api/auth', require('./routes/authRoutes'));
app.listen(PORT, () => console.log(`Serveur sur le port ${PORT}`));
app.use('/api/livres', require('./routes/livreRoutes'));
app.use('/api/emprunts', require('./routes/empruntRoutes'));
app.use('/api/reservations', require('./routes/reservationRoutes'));
app.use('/api/statistiques', require('./routes/statistiqueRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));