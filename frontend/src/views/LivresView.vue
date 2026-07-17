<template>
    <div class="page-livres">
      <div class="entete">
        <h1>Catalogue</h1>
        <p class="sous-titre">{{ total }} livre(s) dans la collection</p>
      </div>
  
      <div class="barre-filtres carte">
        <input
          type="text"
          v-model="recherche"
          placeholder="Rechercher un titre, un auteur..."
          @input="debounceRecherche"
          class="champ-recherche"
        />
  
        <select v-model="genreSelectionne" @change="rechargerPage1">
          <option value="">Tous les genres</option>
          <option v-for="genre in genres" :key="genre" :value="genre">{{ genre }}</option>
        </select>
  
        <label class="case-disponible">
          <input type="checkbox" v-model="uniquementDisponible" @change="rechargerPage1" />
          Disponibles uniquement
        </label>
      </div>
  
      <p v-if="erreur" class="message-erreur">{{ erreur }}</p>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <div v-else-if="livres.length === 0" class="etat-info">
        Aucun livre ne correspond a votre recherche.
      </div>
  
      <div v-else class="grille-livres">
        <div
          v-for="livre in livres"
          :key="livre._id"
          class="carte-livre"
          :class="statutClasse(livre)"
        >
          <router-link :to="`/livres/${livre._id}`" class="carte-livre-lien">
            <div class="carte-livre-titre">{{ livre.titre }}</div>
            <div class="carte-livre-auteur">{{ livre.auteur }}</div>
          </router-link>
  
          <div class="carte-livre-pied">
            <span class="badge" :class="badgeClasse(livre)">
              {{ libelleStatut(livre) }}
            </span>
  
            <div class="actions" v-if="authStore.estConnecte">
              <button
                v-if="livre.exemplairesDisponibles > 0"
                class="btn btn-primaire btn-petit"
                @click="emprunter(livre)"
                :disabled="actionEnCours === livre._id"
              >
                Emprunter
              </button>
              <button
                v-else
                class="btn btn-secondaire btn-petit"
                @click="reserver(livre)"
                :disabled="actionEnCours === livre._id"
              >
                Reserver
              </button>
            </div>
          </div>
        </div>
      </div>
  
      <div v-if="pages > 1" class="pagination">
        <button
          class="btn btn-secondaire btn-petit"
          :disabled="pageActuelle === 1"
          @click="changerPage(pageActuelle - 1)"
        >
          Precedent
        </button>
        <span class="pagination-info">Page {{ pageActuelle }} / {{ pages }}</span>
        <button
          class="btn btn-secondaire btn-petit"
          :disabled="pageActuelle === pages"
          @click="changerPage(pageActuelle + 1)"
        >
          Suivant
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import livreService from '../services/livreService';
  import empruntService from '../services/empruntService';
  import reservationService from '../services/reservationService';
  import { useAuthStore } from '../store/auth';
  
  const authStore = useAuthStore();
  
  const livres = ref([]);
  const genres = ref([]);
  const total = ref(0);
  const pages = ref(1);
  const pageActuelle = ref(1);
  
  const recherche = ref('');
  const genreSelectionne = ref('');
  const uniquementDisponible = ref(false);
  
  const chargement = ref(false);
  const erreur = ref('');
  const actionEnCours = ref(null);
  
  let minuteurRecherche = null;
  
  const chargerLivres = async () => {
    chargement.value = true;
    erreur.value = '';
    try {
      const params = {
        page: pageActuelle.value,
        limite: 9
      };
      if (recherche.value) params.recherche = recherche.value;
      if (genreSelectionne.value) params.genre = genreSelectionne.value;
      if (uniquementDisponible.value) params.disponible = 'true';
  
      const { data } = await livreService.lister(params);
      livres.value = data.livres;
      total.value = data.total;
      pages.value = data.pages;
    } catch (err) {
      erreur.value = 'Impossible de charger le catalogue';
    } finally {
      chargement.value = false;
    }
  };
  
  const chargerGenres = async () => {
    try {
      const { data } = await livreService.listerGenres();
      genres.value = data;
    } catch (err) {
      console.error(err);
    }
  };
  
  const debounceRecherche = () => {
    clearTimeout(minuteurRecherche);
    minuteurRecherche = setTimeout(() => {
      rechargerPage1();
    }, 400);
  };
  
  const rechargerPage1 = () => {
    pageActuelle.value = 1;
    chargerLivres();
  };
  
  const changerPage = (nouvellePage) => {
    pageActuelle.value = nouvellePage;
    chargerLivres();
  };
  
  const statutClasse = (livre) => {
    if (livre.exemplairesDisponibles > 0) return 'disponible';
    return 'indisponible';
  };
  
  const badgeClasse = (livre) => {
    if (livre.exemplairesDisponibles > 0) return 'badge-disponible';
    return 'badge-indisponible';
  };
  
  const libelleStatut = (livre) => {
    if (livre.exemplairesDisponibles > 0) return `${livre.exemplairesDisponibles} disponible(s)`;
    return 'Indisponible';
  };
  
  const emprunter = async (livre) => {
    actionEnCours.value = livre._id;
    try {
      await empruntService.emprunter(livre._id);
      await chargerLivres();
    } catch (err) {
      erreur.value = err.response?.data?.message || "Erreur lors de l'emprunt";
    } finally {
      actionEnCours.value = null;
    }
  };
  
  const reserver = async (livre) => {
    actionEnCours.value = livre._id;
    try {
      await reservationService.reserver(livre._id);
      erreur.value = '';
      alert('Reservation enregistree, vous serez notifie des qu\'un exemplaire sera disponible.');
    } catch (err) {
      erreur.value = err.response?.data?.message || 'Erreur lors de la reservation';
    } finally {
      actionEnCours.value = null;
    }
  };
  
  onMounted(() => {
    chargerLivres();
    chargerGenres();
  });
  </script>
  
  <style scoped>
  .page-livres {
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
  
  .barre-filtres {
    display: flex;
    gap: 0.8rem;
    align-items: center;
    flex-wrap: wrap;
  }
  
  .champ-recherche {
    flex: 1;
    min-width: 220px;
  }
  
  .barre-filtres select {
    width: auto;
    min-width: 160px;
  }
  
  .case-disponible {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
    white-space: nowrap;
  }
  
  .case-disponible input {
    width: auto;
  }
  
  .etat-info {
    text-align: center;
    padding: 2.5rem 0;
    color: var(--couleur-encre-douce);
    font-size: 0.9rem;
  }
  
  .grille-livres {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 1rem;
  }
  
  .carte-livre-lien {
    text-decoration: none;
    color: inherit;
    display: block;
  }
  
  .carte-livre-pied {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.5rem;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  
  .btn-petit {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
  }
  
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    padding: 1rem 0;
  }
  
  .pagination-info {
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
  }
  </style>