import Vue from 'vue';
import BaseMapPopup from './BaseMapPopup';
import { setLayer } from '../plugin/setLayer';
export default class BaseMapControl {
  onAdd(map) {
    this._map = map;
    this._container = document.createElement('div');
    this._container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
    const baseMapButton = document.createElement('button');
    baseMapButton.innerText = '底';
    baseMapButton.style = 'font-size:13px';
    this._container.append(baseMapButton);


    baseMapButton.addEventListener('click', () => {
      const PopupComponent = Vue.extend(BaseMapPopup);
      this._popupComponent = new PopupComponent();
      this._popupComponent.$on('close', () => {
        this._popupComponent.$el.remove();
        this._popupComponent = null;
      });
      this._popupComponent.$on('confirm', ({ nameId, baseId }) => {
        window.localStorage.setItem('yzt.gdgov.cn', JSON.stringify({ nameId, baseId }));
        setLayer(this._map);
        this._popupComponent.$el.remove();
        this._popupComponent = null;
      });
      const mapContainer = this._map.getContainer();
      mapContainer.append(this._popupComponent.$mount().$el);
    })
    return this._container;
  }

  onRemove() {
    this._container.parentNode.removeChild(this._container);
    this._popupComponent?.$el?.remove();
    this._popupComponent = null;
    this._map = undefined;
  }
}
