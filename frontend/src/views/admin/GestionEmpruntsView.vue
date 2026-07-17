<template>
    <div class="page-gestion">
      <div class="entete">
        <div>
          <h1>Gestion des emprunts</h1>
          <p class="sous-titre">{{ emprunts.length }} emprunt(s) affiche(s)</p>
        </div>
        <button class="btn btn-secondaire" @click="lancerVerificationRetards" :disabled="verificationEnCours">
          {{ verificationEnCours ? 'Verification...' : 'Verifier les retards' }}
        </button>
      </div>
  
      <div class="barre-filtres carte">
        <button
          v-for="option in filtres"
          :key="option.valeur"
          class="btn-filtre"
          :class="{ actif: filtreActif === option.valeur }"
          @click="changerFiltre(option.valeur)"
        >
          {{ option.libelle }}
        </button>
      </div>
  
      <p v-if="erreur" class="message-erreur">{{ erreur }}</p>
      <p v-if="message" class="message-succes">{{ message }}</p>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <div v-else class="carte tableau-conteneur">
        <table class="tableau">
          <thead>
            <tr>
              <th>Livre</th>
              <th>Membre</th>
              <th>Emprunte le</th>
              <th>A rendre le</th>
              <th>Statut</th>
              <th>Penalite</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emprunt in emprunts" :key="emprunt._id">
              <td class="cell-titre">{{ emprunt.livre?.titre }}</td>
              <td>
                <div>{{ emprunt.membre?.nom }}</div>
                <div class="sous-cellule">{{ emprunt.membre?.email }}</div>
              </td>
              <td class="cell-donnee">{{ formatDate(emprunt.dateEmprunt) }}</td>
              <td class="cell-donnee">{{ formatDate(emprunt.dateLimite) }}</td>
              <td>
                <span class="badge" :class="badgeClasse(emprunt.statut)">
                  {{ libelleStatut(emprunt.statut) }}
                </span>
              </td>
              <td class="cell-donnee">
                <span v-if="emprunt.penalite > 0" class="valeur-alerte">{{ emprunt.penalite }} Ar</span>
                <span v-else class="sous-cellule">-</span>
              </td>
              <td>
                <button
                  v-if="emprunt.statut !== 'retourne'"
                  class="btn-icone"
                  @click="forcerRetour(emprunt)"
                  :disabled="actionEnCours === emprunt._id"
                >
                  {{ actionEnCours === emprunt._id ? '...' : 'Marquer retourne' }}
                </button>
              </td>
            </tr>
            <tr v-if="emprunts.length === 0">
              <td colspan="7" class="etat-vide">Aucun emprunt pour ce filtre.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import empruntService from '../../services/empruntService';
  
  const emprunts = ref([]);
  const chargement = ref(true);
  const erreur = ref('');
  const message = ref('');
  const actionEnCours = ref(null);
  const verificationEnCours = ref(false);
  const filtreActif = ref('');
  
  const filtres = [
    { libelle: 'Tous', valeur: '' },
    { libelle: 'En cours', valeur: 'en_cours' },
    { libelle: 'En retard', valeur: 'en_retard' },
    { libelle: 'Retournes', valeur: 'retourne' }
  ];
  
  const charger = async () => {
    chargement.value = true;
    erreur.value = '';
    try {
      const { data } = await empruntService.listerTous(filtreActif.value);
      emprunts.value = data;
    } catch (err) {
      erreur.value = 'Impossible de charger les emprunts';
    } finally {
      chargement.value = false;
    }
  };
  
  const changerFiltre = (valeur) => {
    filtreActif.value = valeur;
    charger();
  };
  
  const forcerRetour = async (emprunt) => {
    actionEnCours.value = emprunt._id;
    message.value = '';
    erreur.value = '';
    try {
      await empruntService.retourner(emprunt._id);
      message.value = 'Emprunt marque comme retourne.';
      await charger();
    } catch (err) {
      erreur.value = err.response?.data?.message || 'Erreur lors du retour';
    } finally {
      actionEnCours.value = null;
    }
  };
  
  const lancerVerificationRetards = async () => {
    verificationEnCours.value = true;
    message.value = '';
    erreur.value = '';
    try {
      const { data } = await empruntService.marquerRetards();
      message.value = data.message;
      await charger();
    } catch (err) {
      erreur.value = err.response?.data?.message || 'Erreur lors de la verification';
    } finally {
      verificationEnCours.value = false;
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
  .page-gestion {
    display: flex;
    flex-direction: column;
    gap: 1.3rem;
  }
  
  .entete {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .entete h1 {
    font-size: 1.6rem;
  }
  
  .sous-titre {
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
  }
  
  .barre-filtres {
    display: flex;
    gap: 0.5rem;
  }
  
  .btn-filtre {
    background: transparent;
    border: 1px solid var(--couleur-bordure);
    border-radius: var(--rayon);
    padding: 0.4rem 0.9rem;
    font-size: 0.82rem;
    color: var(--couleur-encre-douce);
    cursor: pointer;
  }
  
  .btn-filtre.actif {
    background-color: var(--couleur-primaire);
    border-color: var(--couleur-primaire);
    color: var(--couleur-fond);
  }
  
  .etat-info {
    text-align: center;
    padding: 2.5rem 0;
    color: var(--couleur-encre-douce);
  }
  
  .tableau-conteneur {
    padding: 0;
    overflow-x: auto;
  }
  
  .tableau {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }
  
  .tableau th {
    text-align: left;
    padding: 0.8rem 1rem;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: var(--couleur-encre-douce);
    border-bottom: 0.5px solid var(--couleur-bordure);
  }
  
  .tableau td {
    padding: 0.8rem 1rem;
    border-bottom: 0.5px solid var(--couleur-bordure);
    vertical-align: top;
  }
  
  .tableau tr:last-child td {
    border-bottom: none;
  }
  
  .cell-titre {
    font-family: var(--font-titre);
    font-weight: 600;
  }
  
  .cell-donnee {
    font-family: var(--font-donnees);
    font-size: 0.82rem;
  }
  
  .sous-cellule {
    font-size: 0.75rem;
    color: var(--couleur-encre-douce);
  }
  
  .valeur-alerte {
    color: var(--couleur-alerte);
    font-weight: 600;
  }
  
  .etat-vide {
    text-align: center;
    color: var(--couleur-encre-douce);
    padding: 2rem;
  }
  
  .btn-icone {
    background: none;
    border: none;
    color: var(--couleur-primaire);
    font-size: 0.78rem;
    cursor: pointer;
    padding: 0.2rem 0;
  }
  
  .message-succes {
    font-size: 0.85rem;
    color: var(--couleur-succes-texte);
    background-color: var(--couleur-succes-claire);
    padding: 0.6rem 0.8rem;
    border-radius: var(--rayon);
  }
  
  .message-erreur {
    font-size: 0.85rem;
    color: var(--couleur-alerte);
    background-color: var(--couleur-alerte-claire);
    padding: 0.6rem 0.8rem;
    border-radius: var(--rayon);
  }
  </style>