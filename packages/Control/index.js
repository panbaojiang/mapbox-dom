import Vue from 'vue'
export default {
  name: 'Control',
  inject: ['instance'],
  props: {
    placement: {
      type: String,
      default: 'top-left'
    }
  },
  data() {
    return {
      map: this.instance(),
      Control: null
    }
  },
  mounted() {
    this.init()
    this.map.addControl(new this.Control(), this.placement)
  },
  methods: {
    init() {
      const Component = Vue.extend({
        render: () => this.$slots.default
      })
      const el = new Component().$mount().$el
      this.Control = class {
        onAdd(map) {
          this._map = map;
          this._container = el
          return this._container
        }
        onRemove() {
          this._container.parentNode.removeChild(this._container);
          this._map = undefined;
        }
      }
    }
  },
  render() {}
}
