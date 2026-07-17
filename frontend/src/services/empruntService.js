import api from './api';

export default {
  emprunter(livreId) {
    return api.post('/emprunts', { livreId });
  },
  mesEmprunts() {
    return api.get('/emprunts/mes-emprunts');
  },
  retourner(id) {
    return api.put(`/emprunts/${id}/retour`);
  },
  listerTous(statut) {
    return api.get('/emprunts', { params: statut ? { statut } : {} });
  },
  marquerRetards() {
    return api.post('/emprunts/marquer-retards');
  }
};