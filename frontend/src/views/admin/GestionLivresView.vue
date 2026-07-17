<template>
    <div class="page-gestion">
      <div class="entete">
        <div>
          <h1>Gestion des livres</h1>
          <p class="sous-titre">{{ livres.length }} livre(s)</p>
        </div>
        <button class="btn btn-primaire" @click="ouvrirCreation">
          + Nouveau livre
        </button>
      </div>
  
      <p v-if="erreur" class="message-erreur">{{ erreur }}</p>
      <p v-if="message" class="message-succes">{{ message }}</p>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <div v-else class="carte tableau-conteneur">
        <table class="tableau">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Auteur</th>
              <th>Genre</th>
              <th>Exemplaires</th>
              <th>Disponibles</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="livre in livres" :key="livre._id">
              <td class="cell-titre">{{ livre.titre }}</td>
              <td>{{ livre.auteur }}</td>
              <td>{{ livre.genre }}</td>
              <td class="cell-donnee">{{ livre.exemplairesTotal }}</td>
              <td class="cell-donnee">
                <span :class="livre.exemplairesDisponibles > 0 ? 'valeur-ok' : 'valeur-alerte'">
                  {{ livre.exemplairesDisponibles }}
                </span>
              </td>
              <td class="cell-actions">
                <button class="btn-icone" @click="ouvrirEdition(livre)" title="Modifier">Modifier</button>
                <button class="btn-icone btn-icone-danger" @click="confirmerSuppression(livre)" title="Supprimer">Supprimer</button>
              </td>
            </tr>
            <tr v-if="livres.length === 0">
              <td colspan="6" class="etat-vide">Aucun livre pour le moment.</td>
            </tr>
          </tbody>
        </table>
      </div>
  
      <div v-if="modalOuverte" class="fond-modal" @click.self="fermerModal">
        <div class="carte modal">
          <h2>{{ livreEnEdition ? 'Modifier le livre' : 'Nouveau livre' }}</h2>
  
          <form @submit.prevent="soumettre" class="formulaire">
            <div class="champ">
              <label>Titre</label>
              <input type="text" v-model="formulaire.titre" required />
            </div>
  
            <div class="champ">
              <label>Auteur</label>
              <input type="text" v-model="formulaire.auteur" required />
            </div>
  
            <div class="ligne-champs">
              <div class="champ">
                <label>Genre</label>
                <input type="text" v-model="formulaire.genre" required />
              </div>
              <div class="champ">
                <label>Annee de publication</label>
                <input type="number" v-model="formulaire.anneePublication" />
              </div>
            </div>
  
            <div class="champ">
              <label>Exemplaires totaux</label>
              <input type="number" v-model="formulaire.exemplairesTotal" min="1" required />
            </div>
  
            <div class="champ">
              <label>Description</label>
              <textarea v-model="formulaire.description" rows="3"></textarea>
            </div>
  
            <p v-if="erreurFormulaire" class="message-erreur">{{ erreurFormulaire }}</p>
  
            <div class="actions-modal">
              <button type="button" class="btn btn-secondaire" @click="fermerModal">Annuler</button>
              <button type="submit" class="btn btn-primaire" :disabled="envoiEnCours">
                {{ envoiEnCours ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import livreService from '../../services/livreService';
  
  const livres = ref([]);
  const chargement = ref(true);
  const erreur = ref('');
  const message = ref('');
  
  const modalOuverte = ref(false);
  const livreEnEdition = ref(null);
  const envoiEnCours = ref(false);
  const erreurFormulaire = ref('');
  
  const formulaireVide = () => ({
    titre: '',
    auteur: '',
    genre: '',
    anneePublication: '',
    exemplairesTotal: 1,
    description: ''
  });
  
  const formulaire = ref(formulaireVide());
  
  const charger = async () => {
    chargement.value = true;
    erreur.value = '';
    try {
      const { data } = await livreService.lister({ limite: 100 });
      livres.value = data.livres;
    } catch (err) {
      erreur.value = 'Impossible de charger les livres';
    } finally {
      chargement.value = false;
    }
  };
  
  const ouvrirCreation = () => {
    livreEnEdition.value = null;
    formulaire.value = formulaireVide();
    erreurFormulaire.value = '';
    modalOuverte.value = true;
  };
  
  const ouvrirEdition = (livre) => {
    livreEnEdition.value = livre;
    formulaire.value = {
      titre: livre.titre,
      auteur: livre.auteur,
      genre: livre.genre,
      anneePublication: livre.anneePublication || '',
      exemplairesTotal: livre.exemplairesTotal,
      description: livre.description || ''
    };
    erreurFormulaire.value = '';
    modalOuverte.value = true;
  };
  
  const fermerModal = () => {
    modalOuverte.value = false;
  };
  
  const soumettre = async () => {
    envoiEnCours.value = true;
    erreurFormulaire.value = '';
    try {
      if (livreEnEdition.value) {
        await livreService.modifier(livreEnEdition.value._id, formulaire.value);
        message.value = 'Livre modifie avec succes.';
      } else {
        await livreService.creer(formulaire.value);
        message.value = 'Livre cree avec succes.';
      }
      modalOuverte.value = false;
      await charger();
    } catch (err) {
      erreurFormulaire.value = err.response?.data?.message || "Erreur lors de l'enregistrement";
    } finally {
      envoiEnCours.value = false;
    }
  };
  
  const confirmerSuppression = async (livre) => {
    if (!confirm(`Supprimer "${livre.titre}" ? Cette action est irreversible.`)) return;
    try {
      await livreService.supprimer(livre._id);
      message.value = 'Livre supprime.';
      await charger();
    } catch (err) {
      erreur.value = err.response?.data?.message || 'Erreur lors de la suppression';
    }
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
    font-weight: 600;
  }
  
  .valeur-ok {
    color: var(--couleur-primaire);
  }
  
  .valeur-alerte {
    color: var(--couleur-alerte);
  }
  
  .etat-vide {
    text-align: center;
    color: var(--couleur-encre-douce);
    padding: 2rem;
  }
  
  .cell-actions {
    display: flex;
    gap: 0.6rem;
  }
  
  .btn-icone {
    background: none;
    border: none;
    color: var(--couleur-primaire);
    font-size: 0.78rem;
    cursor: pointer;
    padding: 0.2rem 0;
  }
  
  .btn-icone-danger {
    color: var(--couleur-alerte);
  }
  
  .fond-modal {
    position: fixed;
    inset: 0;
    background-color: rgba(31, 41, 55, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 200;
    padding: 1rem;
  }
  
  .modal {
    width: 100%;
    max-width: 480px;
    max-height: 90vh;
    overflow-y: auto;
  }
  
  .modal h2 {
    font-size: 1.2rem;
    margin-bottom: 1.2rem;
  }
  
  .formulaire {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }
  
  .champ {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    flex: 1;
  }
  
  .champ label {
    font-size: 0.82rem;
    font-weight: 500;
  }
  
  .ligne-champs {
    display: flex;
    gap: 0.9rem;
  }
  
  textarea {
    resize: vertical;
    font-family: var(--font-corps);
  }
  
  .actions-modal {
    display: flex;
    justify-content: flex-end;
    gap: 0.7rem;
    margin-top: 0.4rem;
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
  import { validerChampRequis, validerNombrePositif } from '../../utils/validation';
  const validerFormulaireLivre = () => {
    const erreurs = [
      validerChampRequis(formulaire.value.titre, 'Le titre'),
      validerChampRequis(formulaire.value.auteur, 'L\'auteur'),
      validerChampRequis(formulaire.value.genre, 'Le genre'),
      validerNombrePositif(formulaire.value.exemplairesTotal, 'Le nombre d\'exemplaires')
    ].filter(Boolean);
  
    if (erreurs.length > 0) {
      erreurFormulaire.value = erreurs[0];
      return false;
    }
    return true;
  };
  
  const soumettre = async () => {
    if (!validerFormulaireLivre()) return;
  
    envoiEnCours.value = true;
    erreurFormulaire.value = '';
    try {
      if (livreEnEdition.value) {
        await livreService.modifier(livreEnEdition.value._id, formulaire.value);
        message.value = 'Livre modifie avec succes.';
      } else {
        await livreService.creer(formulaire.value);
        message.value = 'Livre cree avec succes.';
      }
      modalOuverte.value = false;
      await charger();
    } catch (err) {
      if (!err.response) {
        erreurFormulaire.value = 'Impossible de contacter le serveur';
      } else if (err.response.status >= 500) {
        erreurFormulaire.value = 'Erreur serveur, reessayez dans un instant';
      } else {
        erreurFormulaire.value = err.response?.data?.message || "Erreur lors de l'enregistrement";
      }
    } finally {
      envoiEnCours.value = false;
    }
  };