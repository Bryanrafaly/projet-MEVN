import api from './api';

export default {
  dashboard() {
    return api.get('/statistiques/dashboard');
  },
  livresPopulaires(limite = 5) {
    return api.get('/statistiques/livres-populaires', { params: { limite } });
  },
  membresActifs(limite = 5) {
    return api.get('/statistiques/membres-actifs', { params: { limite } });
  },
  repartitionGenres() {
    return api.get('/statistiques/repartition-genres');
  },
  evolutionEmprunts() {
    return api.get('/statistiques/evolution-emprunts');
  }
};