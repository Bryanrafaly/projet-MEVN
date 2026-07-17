<template>
    <div class="page-emprunts">
      <div class="entete">
        <h1>Mes emprunts</h1>
        <p class="sous-titre">{{ emprunts.length }} emprunt(s)</p>
      </div>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <div v-else-if="emprunts.length === 0" class="etat-info">
        Vous n'avez aucun emprunt pour le moment.
        <router-link to="/livres">Parcourir le catalogue</router-link>
      </div>
  
      <div v-else class="liste-emprunts">
        <div v-for="emprunt in emprunts" :key="emprunt._id" class="carte ligne-emprunt">
          <div class="info-livre">
            <div class="titre-livre">{{ emprunt.livre?.titre }}</div>
            <div class="auteur-livre">{{ emprunt.livre?.auteur }}</div>
          </div>
  
          <div class="info-dates">
            <div>
              <span class="info-label">Emprunte le</span>
              <span class="info-valeur">{{ formatDate(emprunt.dateEmprunt) }}</span>
            </div>
            <div>
              <span class="info-label">A rendre avant le</span>
              <span class="info-valeur">{{ formatDate(emprunt.dateLimite) }}</span>
            </div>
          </div>
  
          <div class="info-statut">
            <span class="badge" :class="badgeClasse(emprunt.statut)">
              {{ libelleStatut(emprunt.statut) }}
            </span>
            <span v-if="emprunt.penalite > 0" class="penalite">
              Penalite : {{ emprunt.penalite }} Ar
            </span>
          </div>
  
          <div class="action-emprunt">
            <button
              v-if="emprunt.statut !== 'retourne'"
              class="btn btn-primaire btn-petit"
              @click="retourner(emprunt)"
              :disabled="actionEnCours === emprunt._id"
            >
              {{ actionEnCours === emprunt._id ? '...' : 'Retourner' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import empruntService from '../services/empruntService';
  import api from '../services/api';
  
  const emprunts = ref([]);
  const chargement = ref(true);
  const actionEnCours = ref(null);
  
  const charger = async () => {
    chargement.value = true;
    try {
      const { data } = await empruntService.mesEmprunts();
      emprunts.value = data;
    } catch (err) {
      console.error(err);
    } finally {
      chargement.value = false;
    }
  };
  
  const retourner = async (emprunt) => {
    actionEnCours.value = emprunt._id;
    try {
      await api.put(`/emprunts/${emprunt._id}/retour`);
      await charger();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors du retour');
    } finally {
      actionEnCours.value = null;
    }
  };
  
  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR');
  };
  
  const badgeClasse = (statut) => {
    if (statut === 'en_cours') return 'badge-disponible';
    if (statut === 'en_retard') return 'badge-retard';
    return 'badge-indisponible';
  };
  
  const libelleStatut = (statut) => {
    if (statut === 'en_cours') return 'En cours';
    if (statut === 'en_retard') return 'En retard';
    return 'Retourne';
  };
  
  onMounted(charger);
  </script>
  
  <style scoped>
  .page-emprunts {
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
  
  .liste-emprunts {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }
  
  .ligne-emprunt {
    display: grid;
    grid-template-columns: 1.5fr 1.5fr 1fr auto;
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
  
  .info-dates {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    font-size: 0.8rem;
  }
  
  .info-label {
    color: var(--couleur-encre-douce);
    margin-right: 0.4rem;
  }
  
  .info-valeur {
    font-family: var(--font-donnees);
    font-weight: 600;
  }
  
  .info-statut {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    align-items: flex-start;
  }
  
  .penalite {
    font-size: 0.75rem;
    color: var(--couleur-alerte);
    font-weight: 500;
  }
  
  .btn-petit {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
  }
  </style>