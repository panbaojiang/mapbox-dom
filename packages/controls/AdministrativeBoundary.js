import Boundary from '../plugin/boundary';
export default class BaseMapControl {
  _container = document.createElement('div');

  onAdd(map) {
    this._map = map;
    this._container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
    const button = document.createElement('button');
    button.innerText = '界';
    button.style = 'font-size:13px';
    let on = true;
    this._boundary = new Boundary(map);
    this._container.append(button);
    const setActive = active => {
      button.style.color = active ? '#0049e8' : ''
      button.style.textShadow = active ? '0 0 10px #96b2ef' : '';
    }
    setActive(on);
    button.addEventListener('click', () => {
      on = !on;
      setActive(on);
      this._boundary.active = on;
    });
    return this._container;
  }

  onRemove() {
    this._container.parentNode.removeChild(this._container);
    this._popupComponent?.$el?.remove();
    this._popupComponent = null;
    this._map = undefined;
  }
}
