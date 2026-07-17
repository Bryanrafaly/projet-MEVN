<template>
    <div class="page-detail">
      <router-link to="/livres" class="lien-retour">&larr; Retour au catalogue</router-link>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <div v-else-if="!livre" class="etat-info">Livre introuvable.</div>
  
      <div v-else class="carte carte-detail">
        <div class="entete-detail">
          <div>
            <h1>{{ livre.titre }}</h1>
            <p class="auteur">{{ livre.auteur }}</p>
          </div>
          <span class="badge" :class="badgeClasse">{{ libelleStatut }}</span>
        </div>
  
        <div class="grille-infos">
          <div class="info">
            <span class="info-label">Genre</span>
            <span class="info-valeur">{{ livre.genre }}</span>
          </div>
          <div class="info" v-if="livre.anneePublication">
            <span class="info-label">Annee</span>
            <span class="info-valeur">{{ livre.anneePublication }}</span>
          </div>
          <div class="info">
            <span class="info-label">Exemplaires</span>
            <span class="info-valeur">{{ livre.exemplairesDisponibles }} / {{ livre.exemplairesTotal }}</span>
          </div>
        </div>
  
        <p v-if="livre.description" class="description">{{ livre.description }}</p>
  
        <p v-if="message" class="message-succes">{{ message }}</p>
        <p v-if="erreur" class="message-erreur">{{ erreur }}</p>
  
        <div class="actions-detail" v-if="authStore.estConnecte">
          <button
            v-if="livre.exemplairesDisponibles > 0"
            class="btn btn-primaire"
            @click="emprunter"
            :disabled="actionEnCours"
          >
            {{ actionEnCours ? 'Traitement...' : 'Emprunter ce livre' }}
          </button>
          <button
            v-else
            class="btn btn-secondaire"
            @click="reserver"
            :disabled="actionEnCours"
          >
            {{ actionEnCours ? 'Traitement...' : 'Reserver ce livre' }}
          </button>
        </div>
  
        <p v-else class="invite-connexion">
          <router-link to="/login">Connectez-vous</router-link> pour emprunter ou reserver ce livre.
        </p>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import livreService from '../services/livreService';
  import empruntService from '../services/empruntService';
  import reservationService from '../services/reservationService';
  import { useAuthStore } from '../store/auth';
  
  const route = useRoute();
  const authStore = useAuthStore();
  
  const livre = ref(null);
  const chargement = ref(true);
  const actionEnCours = ref(false);
  const erreur = ref('');
  const message = ref('');
  
  const badgeClasse = computed(() => {
    return livre.value?.exemplairesDisponibles > 0 ? 'badge-disponible' : 'badge-indisponible';
  });
  
  const libelleStatut = computed(() => {
    if (!livre.value) return '';
    return livre.value.exemplairesDisponibles > 0
      ? `${livre.value.exemplairesDisponibles} disponible(s)`
      : 'Indisponible';
  });
  
  const chargerLivre = async () => {
    chargement.value = true;
    try {
      const { data } = await livreService.obtenir(route.params.id);
      livre.value = data;
    } catch (err) {
      livre.value = null;
    } finally {
      chargement.value = false;
    }
  };
  
  const emprunter = async () => {
    actionEnCours.value = true;
    erreur.value = '';
    message.value = '';
    try {
      await empruntService.emprunter(livre.value._id);
      message.value = 'Emprunt enregistre avec succes.';
      await chargerLivre();
    } catch (err) {
      erreur.value = err.response?.data?.message || "Erreur lors de l'emprunt";
    } finally {
      actionEnCours.value = false;
    }
  };
  
  const reserver = async () => {
    actionEnCours.value = true;
    erreur.value = '';
    message.value = '';
    try {
      await reservationService.reserver(livre.value._id);
      message.value = 'Reservation enregistree. Vous serez notifie des qu\'un exemplaire sera disponible.';
    } catch (err) {
      erreur.value = err.response?.data?.message || 'Erreur lors de la reservation';
    } finally {
      actionEnCours.value = false;
    }
  };
  
  onMounted(chargerLivre);
  </script>
  
  <style scoped>
  .page-detail {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }
  
  .lien-retour {
    font-size: 0.85rem;
    color: var(--couleur-primaire);
    text-decoration: none;
  }
  
  .lien-retour:hover {
    text-decoration: underline;
  }
  
  .etat-info {
    text-align: center;
    padding: 2.5rem 0;
    color: var(--couleur-encre-douce);
  }
  
  .carte-detail {
    max-width: 640px;
  }
  
  .entete-detail {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 1.2rem;
  }
  
  .entete-detail h1 {
    font-size: 1.5rem;
    margin-bottom: 0.2rem;
  }
  
  .auteur {
    font-size: 0.9rem;
    color: var(--couleur-encre-douce);
  }
  
  .grille-infos {
    display: flex;
    gap: 2rem;
    padding: 1rem 0;
    border-top: 0.5px solid var(--couleur-bordure);
    border-bottom: 0.5px solid var(--couleur-bordure);
    margin-bottom: 1.2rem;
  }
  
  .info {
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
    font-size: 0.95rem;
    font-weight: 600;
  }
  
  .description {
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--couleur-encre);
    margin-bottom: 1.2rem;
  }
  
  .message-succes {
    font-size: 0.85rem;
    color: var(--couleur-succes-texte);
    background-color: var(--couleur-succes-claire);
    padding: 0.6rem 0.8rem;
    border-radius: var(--rayon);
    margin-bottom: 1rem;
  }
  
  .message-erreur {
    font-size: 0.85rem;
    color: var(--couleur-alerte);
    background-color: var(--couleur-alerte-claire);
    padding: 0.6rem 0.8rem;
    border-radius: var(--rayon);
    margin-bottom: 1rem;
  }
  
  .invite-connexion {
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
  }
  
  .invite-connexion a {
    color: var(--couleur-primaire);
    font-weight: 500;
  }
  </style>