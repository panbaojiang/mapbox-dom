<template>
  <cdc-map
    style="height:500px"
    @click="handler"
    @mouseover="handler"
    @mousemove="handler">
    <cdc-map-circle
      :data="points"
      @click="handler"
      @mouseover="handler"
      @mouseenter="handler"
      @mouseleave="handler"
      @dblclick="handler"
      @contextmenu="handler">
      <cdc-map-popup>
        <template v-slot="{lnglat, features}">
          <div style="width: 300px">
            <table>
              <tr>
                <th>经度</th>
                <td>{{lnglat[0]}}</td>
              </tr>
              <tr>
                <th>纬度</th>
                <td>{{lnglat[1]}}</td>
              </tr>
              <tr>
                <th>ID</th>
                <td>{{features[0]?.id}}</td>
              </tr>
              <tr>
                <th>GEOJSON</th>
                <td>{{features[0]?.geometry}}</td>
              </tr>
            </table>
          </div>
        </template>
      </cdc-map-popup>
    </cdc-map-circle>
  </cdc-map>
</template>

<script>
export default {
  name: 'MapControl',
  data() {
    return {
      points: [
        { id: 0, lnglat: [ 112.32811953472412, 23.147467549682418 ], color: '#0ff', strokeWidth: 5 },
        { id: 1, lnglat: [ 112.45032624360442, 23.159952367762003 ], strokeWidth: 2, strokeColor: '#f00' },
        { id: 2, lnglat: [ 112.572532952487, 23.309679283264217 ], radius: 19 },
        { id: 3, lnglat: [ 112.558954429278, 23.060041282190426 ] },
        { id: 4, lnglat: [ 113.53660810032306, 24.030970600926537 ] },
        { id: 5, lnglat: [ 113.7131289020391, 23.993760383931473 ] },
        { id: 6, lnglat: [ 114.65004700345736, 24.637203633112875 ] },
        { id: 7, lnglat: [ 113.7131289020391, 25.51041470687477 ] },
        { id: 8, lnglat: [ 115.87210913471324, 23.69569264765819 ] },
        { id: 9, lnglat: [ 116.32020040061002, 23.906894996434488 ] },
        { id: 10, lnglat: [ 115.95358027396674, 26.632499821128008 ] },
        { id: 11, lnglat: [ 115.83137356508638, 26.292136236798754 ] }
      ],
      option: {
        color: 'green',
        blur: 0.2,
        opacity: 0.8,
        radius: 10,
        strokeColor: 'red',
        strokeOpacity: 0.5,
        strokeWidth: 3
      }
    }
  },
  methods: {
    handler(e) {
      console.log(e.type, e.features)
    }
  }
};
</script>

<style scoped>

</style>
