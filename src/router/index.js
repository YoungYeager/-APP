import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue')
  },
  {
    path: '/player',
    name: 'Player',
    component: () => import('../views/Player.vue')
  },
  {
    path: '/learn',
    name: 'Learn',
    component: () => import('../views/Learn.vue')
  },
  {
    path: '/learn/track/:id',
    name: 'LearnTrackDetail',
    component: () => import('../views/LearnTrackDetail.vue')
  },
  {
    path: '/community',
    name: 'Community',
    component: () => import('../views/Community.vue')
  },
  {
    path: '/tickets',
    name: 'Tickets',
    component: () => import('../views/Tickets.vue')
  },
  {
    path: '/ticket-wallet',
    name: 'TicketWallet',
    component: () => import('../views/TicketWallet.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/Profile.vue')
  },
  {
    path: '/growth',
    name: 'GrowthCenter',
    component: () => import('../views/GrowthCenter.vue')
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/Settings.vue')
  },
  {
    path: '/publish',
    name: 'Publish',
    component: () => import('../views/Publish.vue')
  },
  {
    path: '/column/:id',
    name: 'Column',
    component: () => import('../views/Column.vue')
  },
  {
    path: '/sing-practice/:trackId',
    name: 'SingPractice',
    component: () => import('../views/SingPractice.vue')
  },
  {
    path: '/sing-result/:sessionId',
    name: 'SingResult',
    component: () => import('../views/SingResult.vue')
  },
  {
    path: '/moments',
    name: 'MyMoments',
    component: () => import('../views/MyMoments.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
