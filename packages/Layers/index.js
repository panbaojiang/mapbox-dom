import * as turf from '@turf/turf';
import {
  kebabCase as _kebabCase,
  upperFirst as _upperFirst,
  camelCase as _camelCase,
  has as _has,
} from 'lodash-es';
import { layoutKeys } from '../plugin/dict';

const childrenLayers = (name, geoType) => {
  const kebabName = _kebabCase(name);
  const capitalizeName = _upperFirst(_camelCase(name));

  return {
    name: `Map${capitalizeName}`,
    inject: ['instance', 'unique'],
    provide() {
      return {
        layerId: this.id
      }
    },
    props: {
      data: {
        type: Array,
        default: () => ([]),
      },
      name: {
        type: String,
        default: ''
      },
      option: {
        type: Object,
        default: () => ({})
      },
      image: {
        type: Object,
        default: () => ({})
      },
      sourceId: {
        type: String,
        default: ''
      }
    },
    data() {
      return {
        id: this.name || this.unique(),
        map: this.instance(),
        geoId: 0
      }
    },
    computed: {
      opt() {
        const optionKeys = Object.keys(this.option);
        const dataKeys = new Set();
        if (this.isSinglePoint(this.data)) {
          for (const i of this.data) {
            const keys = Object.keys(i);
            keys.forEach(v => {
              if (v !== 'lnglat' && v !== 'id') dataKeys.add(v);
            });
          }
        }
        let customOpt = {};
        for (const k of dataKeys) {
          if (optionKeys.includes(k)) {
            customOpt[k] = ['coalesce', ['get', k], this.option[k]]
          } else {
            customOpt[k] = ['get', k]
          }
        }
        const myOpt = { layout: {}, paint: {} };
        for (const [k, v] of Object.entries({...this.option, ...customOpt})) {
          const regex = /^(icon|text|visibility)/;
          let keyName = layoutKeys.includes(k) ? 'layout' : 'paint'
          if (k.match(regex)) {
            myOpt[keyName][_kebabCase(k)] = v
          } else {
            myOpt[keyName][`${kebabName}-${_kebabCase(k)}`] = v
          }
        }
        return myOpt;
      },
      geometry() {
        /*
        判断数据结构
        [{id, lnglat}, {id, lnglat}] 为point
        [[lng, lat], [lng, lat]] 为multiPoint
         */
        let pointsData
        switch (true) {
          case this.isMultiPoint(this.data):
            pointsData = this.data.map(lnglat => turf[geoType](lnglat, null, { id: this.getGeoId() }));
            break;
          case this.isSinglePoint(this.data):
            pointsData = this.data.map(
              ({ id, lnglat, ...option }) => turf[geoType](
                lnglat,
                option,
                { id: id || this.getGeoId() },
              ),
            );
            break;
        }
        return turf.featureCollection(pointsData, { id: this.id })
      }
    },
    watch: {
      'opt.paint': {
        deep: true,
        handler(val, oldVal) {
          this.watchOpt(val, oldVal, 'paint')
        }
      },
      'opt.layout': {
        deep: true,
        handler(val, oldVal) {
          this.watchOpt(val, oldVal, 'layout')
        }
      },
      geometry: {
        deep: true,
        immediate: true,
        handler: 'watchGeometry'
      }
    },
    destroyed() {
      this.map
      ?.removeLayer(this.id)
      ?.removeSource(this.id)
    },
    methods: {
      watchGeometry(val) {
        const source = this.map.getSource(this.id);
        if (source) {
          source.setData(val);
        } else {
          if (this.opt.layout['icon-image']) this.loadImage();
          this.map.addSource(this.id, {
            type: 'geojson',
            data: this.geometry
          });
          this.map.addLayer({
            id: this.id,
            source: this.id,
            type: kebabName,
            paint: this.opt.paint,
            layout: this.opt.layout
          });
          const events = [
            'click',
            'dblclick',
            'mouseover',
            'mousemove',
            'mouseenter',
            'mouseleave',
            'mouseout',
            'contextmenu'
          ]
          events.forEach(v => {
            this.map.on(v, this.id, e => this.$emit(v, e));
          });
        }
      },
      watchOpt(val, oldVal, type) {
        const fn = type === 'paint' ? 'setPaintProperty' : 'setLayoutProperty'
        for (const item in val) {
          if (val[item] !== oldVal[item]) {
            this.map[fn](this.id, item, val[item]);
          }
        }
      },
      isMultiPoint(data) {
        return data
          && data instanceof Array
          && data.every(v => v instanceof Array)
      },
      isSinglePoint(data) {
        return data
          && data instanceof Array
          && data.every(v =>
            v instanceof Object
            && !(v instanceof Array)
            && _has(v, 'lnglat'))
      },
      getGeoId() {
        const id = this.geoId++;
        return String(id);
      },
      loadImage() {
        for (const [k, v] of Object.entries(this.image)) {
          this.map.loadImage(v, (err, image) => {
            if (err) throw err;
            this.map.addImage(k, image);
          })
        }
      }
    },
    render() {
      return this.$slots.default
    }
  }
}
export const CdcMapCircle = childrenLayers('Circle', 'point');
export const CdcMapFill = childrenLayers('Fill', 'polygon');
export const CdcMapLine = childrenLayers('Line', 'polygon');
export const CdcMapSymbol = childrenLayers('Symbol', 'point');
export const CdcMapHeatmap = childrenLayers('Heatmap', 'point');
