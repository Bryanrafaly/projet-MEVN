import api from './api';

export default {
  mesNotifications() {
    return api.get('/notifications/mes-notifications');
  },
  compterNonLues() {
    return api.get('/notifications/non-lues');
  },
  marquerCommeLue(id) {
    return api.put(`/notifications/${id}/lue`);
  },
  marquerToutesCommeLues() {
    return api.put('/notifications/marquer-toutes-lues');
  }
};