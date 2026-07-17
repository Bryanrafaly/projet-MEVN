import axios from 'axios';
import { useAuthStore } from '../store/auth';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const authStore = useAuthStore();
      authStore.logout();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    if (!error.response) {
      error.messageAffichable = 'Impossible de contacter le serveur. Verifiez votre connexion.';
    } else if (error.response.status >= 500) {
      error.messageAffichable = 'Une erreur technique est survenue. Reessayez dans un instant.';
    } else {
      error.messageAffichable = error.response.data?.message || 'Une erreur est survenue.';
    }

    return Promise.reject(error);
  }
);

export default api;