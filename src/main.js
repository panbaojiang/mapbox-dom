import Vue from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import '@/styles/global.less';
import CdcMap from '../packages';

Vue.config.productionTip = false;
Vue.use(CdcMap, {
  dir: '/vendor'
})

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app');
