import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue')
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/Search.vue')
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
    path: '/learn/tasks',
    name: 'LearnTasks',
    component: () => import('../views/LearnTasks.vue')
  },
  {
    path: '/learn/courses',
    name: 'LearnCourses',
    component: () => import('../views/LearnCourses.vue')
  },
  {
    path: '/learn/courses/:id',
    name: 'LearnCourseDetail',
    component: () => import('../views/LearnCourseDetail.vue')
  },
  {
    path: '/learn/master-radio',
    name: 'LearnMasterRadio',
    component: () => import('../views/LearnMasterRadio.vue')
  },
  {
    path: '/learn/ai-training',
    name: 'LearnAiTraining',
    component: () => import('../views/LearnAiTraining.vue')
  },
  {
    path: '/learn/catalog',
    name: 'LearnCatalog',
    component: () => import('../views/LearnCatalog.vue')
  },
  {
    path: '/learn/reviews',
    name: 'LearnReviews',
    component: () => import('../views/LearnReviews.vue')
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
    path: '/tickets/workbench',
    name: 'TicketWorkbench',
    component: () => import('../views/TicketWorkbench.vue')
  },
  {
    path: '/shop',
    name: 'Shop',
    component: () => import('../views/Shop.vue')
  },
  {
    path: '/shop/manage',
    name: 'ShopManage',
    component: () => import('../views/ShopManage.vue')
  },
  {
    path: '/shop/product/:id',
    name: 'ShopProductDetail',
    component: () => import('../views/ShopProductDetail.vue')
  },
  {
    path: '/shop/order/:id',
    name: 'ShopOrderDetail',
    component: () => import('../views/ShopOrderDetail.vue')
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
    path: '/profile/points',
    name: 'ProfilePoints',
    component: () => import('../views/ProfilePoints.vue')
  },
  {
    path: '/profile/favorites',
    name: 'ProfileFavorites',
    component: () => import('../views/ProfileFavorites.vue')
  },
  {
    path: '/profile/theme',
    name: 'ProfileTheme',
    component: () => import('../views/ProfileTheme.vue')
  },
  {
    path: '/profile/workspace/:module',
    name: 'ProfileWorkspaceDetail',
    component: () => import('../views/ProfileWorkspaceDetail.vue')
  },
  {
    path: '/people/:id',
    name: 'PersonProfile',
    component: () => import('../views/PersonProfile.vue')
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
