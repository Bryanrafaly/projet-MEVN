<template>
    <div class="page-reservations">
      <div class="entete">
        <h1>Mes reservations</h1>
        <p class="sous-titre">{{ reservations.length }} reservation(s)</p>
      </div>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <div v-else-if="reservations.length === 0" class="etat-info">
        Vous n'avez aucune reservation en cours.
        <router-link to="/livres">Parcourir le catalogue</router-link>
      </div>
  
      <div v-else class="liste-reservations">
        <div v-for="reservation in reservations" :key="reservation._id" class="carte ligne-reservation">
          <div class="info-livre">
            <div class="titre-livre">{{ reservation.livre?.titre }}</div>
            <div class="auteur-livre">{{ reservation.livre?.auteur }}</div>
          </div>
  
          <div class="info-position" v-if="reservation.statut === 'active'">
            <span class="info-label">Position dans la file</span>
            <span class="info-valeur">{{ reservation.position }}</span>
          </div>
  
          <div class="info-statut">
            <span class="badge" :class="badgeClasse(reservation.statut)">
              {{ libelleStatut(reservation.statut) }}
            </span>
          </div>
  
          <div class="action-reservation">
            <button
              v-if="reservation.statut === 'active'"
              class="btn btn-secondaire btn-petit"
              @click="annuler(reservation)"
              :disabled="actionEnCours === reservation._id"
            >
              {{ actionEnCours === reservation._id ? '...' : 'Annuler' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import reservationService from '../services/reservationService';
  import api from '../services/api';
  
  const reservations = ref([]);
  const chargement = ref(true);
  const actionEnCours = ref(null);
  
  const charger = async () => {
    chargement.value = true;
    try {
      const { data } = await reservationService.mesReservations();
      reservations.value = data;
    } catch (err) {
      console.error(err);
    } finally {
      chargement.value = false;
    }
  };
  
  const annuler = async (reservation) => {
    actionEnCours.value = reservation._id;
    try {
      await api.put(`/reservations/${reservation._id}/annuler`);
      await charger();
    } catch (err) {
      alert(err.response?.data?.message || "Erreur lors de l'annulation");
    } finally {
      actionEnCours.value = null;
    }
  };
  
  const badgeClasse = (statut) => {
    if (statut === 'active') return 'badge-reserve';
    if (statut === 'satisfaite') return 'badge-disponible';
    return 'badge-indisponible';
  };
  
  const libelleStatut = (statut) => {
    if (statut === 'active') return 'Active';
    if (statut === 'satisfaite') return 'Disponible pour vous';
    return 'Annulee';
  };
  
  onMounted(charger);
  </script>
  
  <style scoped>
  .page-reservations {
    display: flex;
    flex-direction: column;
    gap: 1.3rem;
  }
  
  .entete h1 {
    font-size: 1.6rem;
  }
  
  .sous-titre {
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
  }
  
  .etat-info {
    text-align: center;
    padding: 2.5rem 0;
    color: var(--couleur-encre-douce);
  }
  
  .etat-info a {
    color: var(--couleur-primaire);
    margin-left: 0.3rem;
  }
  
  .liste-reservations {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }
  
  .ligne-reservation {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1fr auto;
    gap: 1rem;
    align-items: center;
  }
  
  .titre-livre {
    font-family: var(--font-titre);
    font-weight: 600;
    font-size: 0.95rem;
  }
  
  .auteur-livre {
    font-size: 0.8rem;
    color: var(--couleur-encre-douce);
  }
  
  .info-position {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  
  .info-label {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--couleur-encre-douce);
  }
  
  .info-valeur {
    font-family: var(--font-donnees);
    font-size: 1.1rem;
    font-weight: 600;
  }
  
  .info-statut {
    display: flex;
    align-items: center;
  }
  
  .btn-petit {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
  }
  </style>