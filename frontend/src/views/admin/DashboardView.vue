<template>
    <div class="page-dashboard">
      <div class="entete">
        <h1>Dashboard admin</h1>
        <p class="sous-titre">Vue d'ensemble de la bibliotheque</p>
      </div>
  
      <div v-if="chargement" class="etat-info">Chargement...</div>
  
      <template v-else>
        <div class="grille-stats">
          <div class="stat-carte">
            <div class="stat-label">Livres</div>
            <div class="stat-valeur">{{ stats.totalLivres }}</div>
          </div>
          <div class="stat-carte">
            <div class="stat-label">Exemplaires</div>
            <div class="stat-valeur">{{ stats.totalExemplaires }}</div>
          </div>
          <div class="stat-carte">
            <div class="stat-label">Membres</div>
            <div class="stat-valeur">{{ stats.totalMembres }}</div>
          </div>
          <div class="stat-carte">
            <div class="stat-label">Emprunts en cours</div>
            <div class="stat-valeur" style="color: var(--couleur-primaire);">{{ stats.empruntsEnCours }}</div>
          </div>
          <div class="stat-carte">
            <div class="stat-label">En retard</div>
            <div class="stat-valeur" style="color: var(--couleur-alerte);">{{ stats.empruntsEnRetard }}</div>
          </div>
          <div class="stat-carte">
            <div class="stat-label">Reservations actives</div>
            <div class="stat-valeur" style="color: var(--couleur-accent);">{{ stats.reservationsActives }}</div>
          </div>
        </div>
  
        <div class="grille-graphiques">
          <div class="carte">
            <h3>Evolution des emprunts (30 jours)</h3>
            <canvas ref="canvasEvolution"></canvas>
          </div>
  
          <div class="carte">
            <h3>Repartition par genre</h3>
            <canvas ref="canvasGenres"></canvas>
          </div>
        </div>
  
        <div class="grille-listes">
          <div class="carte">
            <h3>Livres les plus empruntes</h3>
            <div v-for="(item, index) in livresPopulaires" :key="item.livreId" class="ligne-classement">
              <span class="rang">{{ index + 1 }}</span>
              <div class="info-classement">
                <div class="titre-classement">{{ item.titre }}</div>
                <div class="sous-classement">{{ item.auteur }}</div>
              </div>
              <span class="valeur-classement">{{ item.nombreEmprunts }}</span>
            </div>
          </div>
  
          <div class="carte">
            <h3>Membres les plus actifs</h3>
            <div v-for="(item, index) in membresActifs" :key="item.membreId" class="ligne-classement">
              <span class="rang">{{ index + 1 }}</span>
              <div class="info-classement">
                <div class="titre-classement">{{ item.nom }}</div>
                <div class="sous-classement">{{ item.email }}</div>
              </div>
              <span class="valeur-classement">{{ item.nombreEmprunts }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, nextTick } from 'vue';
  import Chart from 'chart.js/auto';
  import statistiqueService from '../../services/statistiqueService';
  
  const chargement = ref(true);
  const stats = ref({});
  const livresPopulaires = ref([]);
  const membresActifs = ref([]);
  
  const canvasEvolution = ref(null);
  const canvasGenres = ref(null);
  
  const COULEUR_PRIMAIRE = '#2C5F5D';
  const COULEUR_ACCENT = '#B8722E';
  const PALETTE_GENRES = ['#2C5F5D', '#B8722E', '#5DCAA5', '#D85A30', '#888780', '#7F77DD'];
  
  const chargerDonnees = async () => {
    chargement.value = true;
    try {
      const [dashboardRes, livresRes, membresRes, genresRes, evolutionRes] = await Promise.all([
        statistiqueService.dashboard(),
        statistiqueService.livresPopulaires(5),
        statistiqueService.membresActifs(5),
        statistiqueService.repartitionGenres(),
        statistiqueService.evolutionEmprunts()
      ]);
  
      stats.value = dashboardRes.data;
      livresPopulaires.value = livresRes.data;
      membresActifs.value = membresRes.data;
  
      await nextTick();
      dessinerGraphiqueEvolution(evolutionRes.data);
      dessinerGraphiqueGenres(genresRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      chargement.value = false;
    }
  };
  
  const dessinerGraphiqueEvolution = (donnees) => {
    new Chart(canvasEvolution.value, {
      type: 'line',
      data: {
        labels: donnees.map(d => d._id),
        datasets: [{
          label: 'Emprunts',
          data: donnees.map(d => d.total),
          borderColor: COULEUR_PRIMAIRE,
          backgroundColor: 'rgba(44, 95, 93, 0.1)',
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
      }
    });
  };
  
  const dessinerGraphiqueGenres = (donnees) => {
    new Chart(canvasGenres.value, {
      type: 'doughnut',
      data: {
        labels: donnees.map(d => d._id),
        datasets: [{
          data: donnees.map(d => d.total),
          backgroundColor: PALETTE_GENRES
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } }
      }
    });
  };
  
  onMounted(chargerDonnees);
  </script>
  
  <style scoped>
  .page-dashboard {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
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
  
  .grille-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 0.8rem;
  }
  
  .grille-graphiques {
    display: grid;
    grid-template-columns: 1.3fr 1fr;
    gap: 1rem;
  }
  
  .grille-graphiques h3, .grille-listes h3 {
    font-size: 0.95rem;
    margin-bottom: 1rem;
  }
  
  .grille-listes {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  
  .ligne-classement {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.6rem 0;
    border-bottom: 0.5px solid var(--couleur-bordure);
  }
  
  .ligne-classement:last-child {
    border-bottom: none;
  }
  
  .rang {
    font-family: var(--font-donnees);
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--couleur-encre-douce);
    width: 20px;
  }
  
  .info-classement {
    flex: 1;
  }
  
  .titre-classement {
    font-size: 0.88rem;
    font-weight: 500;
  }
  
  .sous-classement {
    font-size: 0.75rem;
    color: var(--couleur-encre-douce);
  }
  
  .valeur-classement {
    font-family: var(--font-donnees);
    font-size: 1rem;
    font-weight: 600;
    color: var(--couleur-primaire);
  }
  </style>