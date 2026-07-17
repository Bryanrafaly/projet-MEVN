import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../store/auth';

const routes = [
  {
    path: '/',
    redirect: '/livres'
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/livres',
    name: 'livres',
    component: () => import('../views/LivresView.vue')
  },
  {
    path: '/livres/:id',
    name: 'livre-detail',
    component: () => import('../views/LivreDetailView.vue')
  },
  {
    path: '/mes-emprunts',
    name: 'mes-emprunts',
    component: () => import('../views/MesEmpruntsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/mes-reservations',
    name: 'mes-reservations',
    component: () => import('../views/MesReservationsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/dashboard',
    name: 'admin-dashboard',
    component: () => import('../views/admin/DashboardView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/livres',
    name: 'admin-livres',
    component: () => import('../views/admin/GestionLivresView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/emprunts',
    name: 'admin-emprunts',
    component: () => import('../views/admin/GestionEmpruntsView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Garde de navigation : protège les routes selon connexion/rôle
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.estConnecte) {
    return next({ name: 'login' });
  }

  if (to.meta.requiresAdmin && !authStore.estAdmin) {
    return next({ name: 'livres' });
  }

  if (to.meta.guestOnly && authStore.estConnecte) {
    return next({ name: 'livres' });
  }

  next();
});

export default router;