<template>
    <div class="cloche-conteneur" v-click-outside="fermer">
      <button class="btn-cloche" @click="basculer">
        <span class="icone-cloche">&#128276;</span>
        <span v-if="nonLues > 0" class="badge-compteur">{{ nonLues }}</span>
      </button>
  
      <div v-if="ouvert" class="panneau-notifications">
        <div class="panneau-entete">
          <span>Notifications</span>
          <button
            v-if="notifications.length > 0"
            class="lien-tout-lire"
            @click="toutMarquerLu"
          >
            Tout marquer comme lu
          </button>
        </div>
  
        <div v-if="chargement" class="etat-vide">Chargement...</div>
  
        <div v-else-if="notifications.length === 0" class="etat-vide">
          Aucune notification.
        </div>
  
        <div v-else class="liste-notifications">
          <div
            v-for="notif in notifications"
            :key="notif._id"
            class="item-notification"
            :class="{ 'non-lue': !notif.lue }"
            @click="marquerLue(notif)"
          >
            <span class="point-statut" :class="typeClasse(notif.type)"></span>
            <div class="contenu-notification">
              <div class="message-notification">{{ notif.message }}</div>
              <div class="date-notification">{{ formatDate(notif.createdAt) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, onUnmounted } from 'vue';
  import notificationService from '../services/notificationService';
  
  const ouvert = ref(false);
  const chargement = ref(false);
  const notifications = ref([]);
  const nonLues = ref(0);
  
  let intervalle = null;
  
  const chargerCompteur = async () => {
    try {
      const { data } = await notificationService.compterNonLues();
      nonLues.value = data.count;
    } catch (err) {
      console.error(err);
    }
  };
  
  const chargerNotifications = async () => {
    chargement.value = true;
    try {
      const { data } = await notificationService.mesNotifications();
      notifications.value = data;
    } catch (err) {
      console.error(err);
    } finally {
      chargement.value = false;
    }
  };
  
  const basculer = () => {
    ouvert.value = !ouvert.value;
    if (ouvert.value) {
      chargerNotifications();
    }
  };
  
  const fermer = () => {
    ouvert.value = false;
  };
  
  const marquerLue = async (notif) => {
    if (notif.lue) return;
    try {
      await notificationService.marquerCommeLue(notif._id);
      notif.lue = true;
      await chargerCompteur();
    } catch (err) {
      console.error(err);
    }
  };
  
  const toutMarquerLu = async () => {
    try {
      await notificationService.marquerToutesCommeLues();
      notifications.value.forEach(n => (n.lue = true));
      nonLues.value = 0;
    } catch (err) {
      console.error(err);
    }
  };
  
  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const typeClasse = (type) => {
    if (type === 'retard') return 'point-alerte';
    if (type === 'livre_disponible') return 'point-succes';
    return 'point-info';
  };
  
  onMounted(() => {
    chargerCompteur();
    intervalle = setInterval(chargerCompteur, 30000);
  });
  
  onUnmounted(() => {
    clearInterval(intervalle);
  });
  </script>
  
  <style scoped>
  .cloche-conteneur {
    position: relative;
  }
  
  .btn-cloche {
    position: relative;
    background: transparent;
    border: none;
    cursor: pointer;
    font-size: 1.1rem;
    padding: 0.3rem;
    color: var(--couleur-fond);
  }
  
  .badge-compteur {
    position: absolute;
    top: -2px;
    right: -2px;
    background-color: var(--couleur-accent);
    color: var(--couleur-fond);
    font-size: 0.65rem;
    font-weight: 600;
    min-width: 16px;
    height: 16px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 3px;
  }
  
  .panneau-notifications {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    width: 320px;
    background-color: var(--couleur-surface);
    border: 0.5px solid var(--couleur-bordure);
    border-radius: var(--rayon-carte);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    z-index: 100;
    color: var(--couleur-encre);
    overflow: hidden;
  }
  
  .panneau-entete {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.8rem 1rem;
    border-bottom: 0.5px solid var(--couleur-bordure);
    font-size: 0.85rem;
    font-weight: 600;
  }
  
  .lien-tout-lire {
    background: none;
    border: none;
    color: var(--couleur-primaire);
    font-size: 0.75rem;
    font-weight: 500;
    cursor: pointer;
  }
  
  .etat-vide {
    padding: 1.5rem 1rem;
    text-align: center;
    font-size: 0.85rem;
    color: var(--couleur-encre-douce);
  }
  
  .liste-notifications {
    max-height: 320px;
    overflow-y: auto;
  }
  
  .item-notification {
    display: flex;
    gap: 0.6rem;
    padding: 0.75rem 1rem;
    border-bottom: 0.5px solid var(--couleur-bordure);
    cursor: pointer;
  }
  
  .item-notification:last-child {
    border-bottom: none;
  }
  
  .item-notification.non-lue {
    background-color: var(--couleur-primaire-claire);
  }
  
  .point-statut {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-top: 5px;
    flex-shrink: 0;
  }
  
  .point-alerte {
    background-color: var(--couleur-alerte);
  }
  
  .point-succes {
    background-color: var(--couleur-succes);
  }
  
  .point-info {
    background-color: var(--couleur-accent);
  }
  
  .contenu-notification {
    flex: 1;
  }
  
  .message-notification {
    font-size: 0.82rem;
    line-height: 1.4;
    color: var(--couleur-encre);
  }
  
  .date-notification {
    font-size: 0.7rem;
    color: var(--couleur-encre-douce);
    margin-top: 0.2rem;
  }
  </style>