import api from './api';

export default {
  lister(params) {
    return api.get('/livres', { params });
  },
  obtenir(id) {
    return api.get(`/livres/${id}`);
  },
  listerGenres() {
    return api.get('/livres/genres');
  },
  creer(donnees) {
    return api.post('/livres', donnees);
  },
  modifier(id, donnees) {
    return api.put(`/livres/${id}`, donnees);
  },
  supprimer(id) {
    return api.delete(`/livres/${id}`);
  }
};