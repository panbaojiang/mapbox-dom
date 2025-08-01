import * as turf from '@turf/turf';
import Vue from 'vue';
export default {
  name: 'Popup',
  inject: ['instance', 'unique', 'layerId'],
  props: {
    trigger: { // ['click', 'hover']
      type: String,
      default: 'click'
    }
  },
  data() {
    return {
      map: this.instance(),
      popup: null
    }
  },
  computed: {},
  watch: {},
  mounted() {
    if (this.trigger === 'click') {
      this.popup = new window.GeoGlobe.Popup({
        className: this.$attrs.class
      });
      this.map.on('click', this.layerId, this.activeHandler);
    } else {
      this.popup = new window.GeoGlobe.Popup({
        className: this.$attrs.class,
        closeButton: false,
        closeOnClick: false
      });
      this.map.on('mouseenter', this.layerId, this.activeHandler);
      this.map.on('mouseleave', this.layerId, this.deactiveHandler);

    }
  },
  destroyed() {
    this.map.off('click', this.layerId, this.activeHandler)
    this.map.off('mouseenter', this.layerId, this.activeHandler)
    this.map.off('mouseleave', this.layerId, this.deactiveHandler)
  },
  methods: {
    activeHandler(e) {
      const features = e.features;
      const lnglat = turf.getCoord(features[0]);
      const Container = Vue.extend({
        render: () => this.$scopedSlots.default({ lnglat, features })
      })
      const el = new Container().$mount().$el
      this.popup
        .setLngLat(lnglat)
        .setDOMContent(el)
        .addTo(this.map)
    },
    deactiveHandler() {
      this.popup.remove()
    }
  },
  render() {}
}
