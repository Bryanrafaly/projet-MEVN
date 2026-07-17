<template>
    <div class="page-auth">
      <div class="carte carte-auth">
        <h2>Connexion</h2>
        <p class="sous-titre">Accedez a votre espace bibliotheque</p>
  
        <form @submit.prevent="soumettre" class="formulaire">
          <div class="champ">
            <label>Email</label>
            <input
              type="email"
              v-model="email"
              placeholder="nom@exemple.com"
              :class="{ 'champ-invalide': erreurEmail }"
              @blur="erreurEmail = validerEmail(email)"
            />
            <span v-if="erreurEmail" class="erreur-champ">{{ erreurEmail }}</span>
          </div>
  
          <div class="champ">
            <label>Mot de passe</label>
            <input
              type="password"
              v-model="motDePasse"
              placeholder="********"
              :class="{ 'champ-invalide': erreurMotDePasse }"
            />
            <span v-if="erreurMotDePasse" class="erreur-champ">{{ erreurMotDePasse }}</span>
          </div>
  
          <p v-if="erreur" class="message-erreur">{{ erreur }}</p>
  
          <button type="submit" class="btn btn-primaire btn-large" :disabled="chargement">
            {{ chargement ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>
  
        <p class="lien-bas">
          Pas encore de compte ?
          <router-link to="/register">Inscrivez-vous</router-link>
        </p>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../store/auth';
  import { validerEmail } from '../utils/validation';
  
  const router = useRouter();
  const authStore = useAuthStore();
  
  const email = ref('');
  const motDePasse = ref('');
  const erreur = ref('');
  const erreurEmail = ref('');
  const erreurMotDePasse = ref('');
  const chargement = ref(false);
  
  const validerFormulaire = () => {
    erreurEmail.value = validerEmail(email.value);
    erreurMotDePasse.value = motDePasse.value ? '' : 'Le mot de passe est requis';
    return !erreurEmail.value && !erreurMotDePasse.value;
  };
  
  const soumettre = async () => {
    erreur.value = '';
    if (!validerFormulaire()) return;
  
    chargement.value = true;
    try {
      await authStore.login(email.value, motDePasse.value);
      router.push('/livres');
    } catch (err) {
      if (err.response?.status === 401) {
        erreur.value = 'Email ou mot de passe incorrect';
      } else if (!err.response) {
        erreur.value = 'Impossible de contacter le serveur, verifiez votre connexion';
      } else {
        erreur.value = err.response?.data?.message || 'Une erreur est survenue';
      }
    } finally {
      chargement.value = false;
    }
  };
  </script>
  
  <style scoped>
  .page-auth {
    display: flex;
    justify-content: center;
    padding-top: 3rem;
  }
  
  .carte-auth {
    width: 100%;
    max-width: 400px;
  }
  
  .carte-auth h2 {
    font-size: 1.4rem;
    margin-bottom: 0.3rem;
  }
  
  .sous-titre {
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
    margin-bottom: 1.5rem;
  }
  
  .formulaire {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  
  .champ {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  
  .champ label {
    font-size: 0.85rem;
    font-weight: 500;
    color: var(--couleur-encre);
  }
  
  .champ-invalide {
    border-color: var(--couleur-alerte) !important;
  }
  
  .erreur-champ {
    font-size: 0.75rem;
    color: var(--couleur-alerte);
  }
  
  .btn-large {
    width: 100%;
    padding: 0.7rem;
    margin-top: 0.3rem;
  }
  
  .btn-large:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  .message-erreur {
    font-size: 0.82rem;
    color: var(--couleur-alerte);
    background-color: var(--couleur-alerte-claire);
    padding: 0.5rem 0.7rem;
    border-radius: var(--rayon);
  }
  
  .lien-bas {
    text-align: center;
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
    margin-top: 1.3rem;
  }
  
  .lien-bas a {
    color: var(--couleur-primaire);
    font-weight: 500;
    text-decoration: none;
  }
  
  .lien-bas a:hover {
    text-decoration: underline;
  }
  </style>