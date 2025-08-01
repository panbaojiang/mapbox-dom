import Vue from 'vue';
import VueRouter from 'vue-router';
import HomeView from '../views/HomeView.vue';

Vue.use(VueRouter);

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/quick-start',
    name: '快速使用',
    component: () => import('@/views/QuickStart')
  },
  {
    path: '/map-circle',
    name: '点数据',
    component: () => import('@/views/MapCircle')
  },
  {
    path: '/map-control',
    name: '自定义面板',
    component: () => import('@/views/MapControl')
  },
  {
    path: '/map-popup',
    name: '弹窗',
    component: () => import('@/views/MapPopup')
  }
];

const router = new VueRouter({
  routes
});

export default router;
export { routes }
