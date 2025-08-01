import 'core-js/stable';
import 'regenerator-runtime/runtime';
import CdcMap from './Map';
import { CdcMapCircle, CdcMapFill, CdcMapLine, CdcMapSymbol, CdcMapHeatmap } from './Layers';
import CdcMapControl from './Control';
import CdcMapPopup from './Popup';

const components = {
  CdcMap,
  CdcMapCircle,
  CdcMapFill,
  CdcMapLine,
  CdcMapSymbol,
  CdcMapHeatmap,
  CdcMapControl,
  CdcMapPopup
};
const install = (Vue, options = {}) => {
  for (const i in components) {
    const com = components[i]
    Vue.component(i, com);
  }
  Vue.prototype.$dir = options.dir;
};
if (typeof window !== 'undefined' && window.Vue) {
  install(window.Vue);
}
export default {
  install,
  components
};
