export default class ZoomLevelControl {
  onAdd(map) {
    this._map = map;
    this._container = document.createElement('div');
    this._container.className = 'mapboxgl-ctrl mapboxgl-ctrl-group';
    const round = (number, precision = 0) => {
      const _precision = Math.pow(10, precision);
      const num = typeof number === 'function' ? number() : number;
      return Math.round(num * _precision) / _precision;
    };
    const zoomLevel = document.createElement('div');
    const zoomIn = document.createElement('button');
    const zoomOut = document.createElement('button');
    zoomLevel.className = 'mapboxgl-ctrl-display';
    zoomIn.className = 'mapboxgl-ctrl-icon mapboxgl-ctrl-zoom-in';
    zoomIn.type = 'button';
    zoomIn.title = '放大';
    zoomOut.className = 'mapboxgl-ctrl-icon mapboxgl-ctrl-zoom-out';
    zoomOut.type = 'button';
    zoomOut.title = '缩小';

    this._container.append(zoomIn);
    this._container.append(zoomLevel);
    this._container.append(zoomOut);

    // const innerHtml = `
    //   <button class="mapboxgl-ctrl-icon mapboxgl-ctrl-zoom-in" title="放大">放大</button>
    //   <div class="mapboxgl-ctrl-display" title="缩放级别">-</div>
    //   <button class="mapboxgl-ctrl-icon mapboxgl-ctrl-zoom-out" title="缩小">缩小</button>
    // `;
    // this._container.innerHTML = innerHtml;
    // const $zoomIn = this._container.querySelector('')

    const setZoomLevel = () => {
      zoomLevel.textContent = round(this._map.getZoom(), 1);
    };
    const setButtonStatus = () => {
      const [minZoom, maxZoom] = [
        this._map.getMinZoom(),
        this._map.getMaxZoom()
      ];
      const zoom = this._map.getZoom();
      if (zoom > minZoom) {
        zoomOut.classList.remove('mapboxgl-ctrl-icon-disabled');
        zoomOut.disabled = false;
      } else {
        zoomOut.classList.add('mapboxgl-ctrl-icon-disabled');
        zoomOut.disabled = true;
      }
      if (zoom < maxZoom) {
        zoomIn.classList.remove('mapboxgl-ctrl-icon-disabled');
        zoomIn.disabled = false;
      } else {
        zoomIn.classList.add('mapboxgl-ctrl-icon-disabled');
        zoomIn.disabled = true;
      }
    };

    setZoomLevel();
    setButtonStatus();

    this._map.on('zoom', setZoomLevel);
    this._map.on('zoomend', setButtonStatus);

    zoomIn.addEventListener('click', this._map.zoomIn.bind(this._map), false);
    zoomOut.addEventListener('click', this._map.zoomOut.bind(this._map), false);

    return this._container;
  }

  onRemove() {
    this._container.parentNode.removeChild(this._container);
    this._map = undefined;
  }
}
