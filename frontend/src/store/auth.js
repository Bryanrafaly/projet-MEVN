import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user')) || null
  }),

  getters: {
    estConnecte: (state) => !!state.token,
    estAdmin: (state) => state.user?.role === 'admin'
  },

  actions: {
    async login(email, motDePasse) {
      const { data } = await api.post('/auth/login', { email, motDePasse });
      this.setSession(data.token, data.user);
      return data;
    },

    async register(nom, email, motDePasse) {
      const { data } = await api.post('/auth/register', { nom, email, motDePasse });
      this.setSession(data.token, data.user);
      return data;
    },

    setSession(token, user) {
      this.token = token;
      this.user = user;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    },

    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
});