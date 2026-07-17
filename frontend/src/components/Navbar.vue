<template>
    <nav class="navbar">
      <div class="navbar-brand">
        <router-link to="/livres">📚 Bibliothèque</router-link>
      </div>
  
      <div class="navbar-links">
        <router-link to="/livres">Livres</router-link>
  
        <template v-if="authStore.estConnecte">
          <router-link to="/mes-emprunts">Mes emprunts</router-link>
          <router-link to="/mes-reservations">Mes réservations</router-link>
  
          <template v-if="authStore.estAdmin">
            <router-link to="/admin/dashboard">Dashboard</router-link>
            <router-link to="/admin/livres">Gestion livres</router-link>
            <router-link to="/admin/emprunts">Gestion emprunts</router-link>
          </template>
  
          <NotificationBell />
  
          <span class="navbar-user">{{ authStore.user.nom }}</span>
          <button @click="deconnexion" class="btn-logout">Déconnexion</button>
        </template>
  
        <template v-else>
          <router-link to="/login">Connexion</router-link>
          <router-link to="/register">Inscription</router-link>
        </template>
      </div>
    </nav>
  </template>
  
  <script setup>
  import { useAuthStore } from '../store/auth';
  import { useRouter } from 'vue-router';
  import NotificationBell from './NotificationBell.vue';
  
  const authStore = useAuthStore();
  const router = useRouter();
  
  const deconnexion = () => {
    authStore.logout();
    router.push('/login');
  };
  </script>
  
  <style scoped>
  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.9rem 1.5rem;
    background-color: var(--couleur-primaire-sombre);
    color: var(--couleur-fond);
  }
  
  .navbar-brand a {
    color: var(--couleur-fond);
    font-family: var(--font-titre);
    font-size: 1.15rem;
    font-weight: 600;
    text-decoration: none;
  }
  
  .navbar-links {
    display: flex;
    align-items: center;
    gap: 1.3rem;
  }
  
  .navbar-links a {
    color: #D7E4E2;
    text-decoration: none;
    font-size: 0.88rem;
  }
  
  .navbar-links a.router-link-active {
    color: var(--couleur-fond);
    font-weight: 500;
    border-bottom: 2px solid var(--couleur-accent);
    padding-bottom: 2px;
  }
  
  .navbar-user {
    font-size: 0.85rem;
    color: #D7E4E2;
    margin-left: 0.3rem;
  }
  
  .btn-logout {
    background-color: transparent;
    color: var(--couleur-fond);
    border: 1px solid var(--couleur-accent);
    padding: 0.35rem 0.8rem;
    border-radius: var(--rayon);
    cursor: pointer;
    font-size: 0.8rem;
  }
  
  .btn-logout:hover {
    background-color: var(--couleur-accent);
  }
  </style>