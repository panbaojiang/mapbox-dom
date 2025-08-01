<script>
import ZoomLevel from '../controls/ZoomLevel';
import BaseMap from '../controls/BaseMap';
import AdministrativeBoundary from '../controls/AdministrativeBoundary';
import { setLayer } from '../plugin/setLayer';
import loadjs from 'loadjs';

const cfg = {
  center: [113.272753, 23.139257],
  zoom: 7,
  zooms: [7, 19]
};
export default {
  name: 'CdcMap',
  provide() {
    return {
      instance: this.getInstance,
      unique: this.getUnique
    };
  },
  props: {
    bgColor: {
      type: String,
      default: '#fff'
    }
  },
  data() {
    return {
      map: null,
      onLoad: false,
      unique: 0
    };
  },
  mounted() {
    loadjs(`${this.$dir}/mapbox-gl.css`);
    loadjs(`${this.$dir}/mapbox-gl.js`, () => {
      loadjs(`${this.$dir}/GeoGlobeJS.min.js`, () => {
        this.init();
      })
    })
  },
  destroyed() {
    if (this.map) {
      this.map.remove()
      this.map = null
    }
  },
  methods: {
    init() {
      if (this.map) return;
      const container = this.$refs.map;
      this.map = new window.GeoGlobe.Map({
        container,
        center: cfg.center,
        zoom: cfg.zoom,
        minZoom: cfg.zooms[0],
        maxZoom: cfg.zooms[1],
        mapCRS: {
          topTileExtent: [-180, -270, 180, 90],
          coordtransform: 'none',
          tileSize: 256
        },
        isIntScrollZoom: true,
        // renderWorldCopies: false,
        // isAttributionControl: false,
        // is3Dpitching: false
      });
      this.map.$dir = this.$dir;
      this.map.$bgColor = this.bgColor;
      this.addControl(this.map);
      this.map.on('load', () => {
        setLayer(this.map);
        this.onLoad = true;
        this.$emit('load', this.map);
      })
      const events = [
        'click',
        'dblclick',
        'mouseover',
        'mousemove',
        'mouseout',
        'contextmenu'
      ];
      events.forEach((v) => {
        this.map.on(v, (e) => this.$emit(v, e));
      });
    },
    addControl(map) {
      // 比例控制器
      const scaleControl = new window.GeoGlobe.Control.Scale();
      map.addControl(scaleControl, 'bottom-left');
      // 缩放控制器
      const zoomLevelControl = new ZoomLevel();
      map.addControl(zoomLevelControl, 'bottom-right');
      // 底图控制器
      const baseMapControl = new BaseMap();
      map.addControl(baseMapControl, 'bottom-right');
      // 行政边界
      const administrativeBoundaryeMapControl = new AdministrativeBoundary();
      map.addControl(administrativeBoundaryeMapControl, 'bottom-right');
    },
    getInstance() {
      return this.map;
    },
    getUnique() {
      const unique = this.unique++;
      return String(unique);
    }
  },
  render() {
    return (
      <div class="map" ref="map">
        {this.onLoad && this.$slots.default}
      </div>
    );
  }
};

// export const {
//   Circle, Fill, Line, Symbol, Heatmap
// } = {
//   Circle: childrenLayers('Circle', 'point'),
//   Fill: childrenLayers('Fill', 'polygon'),
//   Line: childrenLayers('Line', 'polygon'),
//   Symbol: childrenLayers('Symbol', 'point'),
//   Heatmap: childrenLayers('Heatmap', 'point'),
// };
// export { Popup, Control }
</script>

<style scoped lang="less">
.map {
  height: 100%;
}
</style>
<style lang="less">
.mapboxgl-ctrl-display {
  width: 30px;
  height: 20px;
  display: flex;
  place-content: center;
  border-style: solid;
  border-width: 1px 0;
  border-color: #ddd;
  user-select: none;
}
</style>
