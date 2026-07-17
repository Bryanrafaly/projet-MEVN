import api from './api';

export default {
  reserver(livreId) {
    return api.post('/reservations', { livreId });
  },
  mesReservations() {
    return api.get('/reservations/mes-reservations');
  }
};