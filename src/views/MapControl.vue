<template>
  <cdc-map style="height:500px">
    <cdc-map-control>
      <div class="mapboxgl-ctrl-group mapboxgl-ctrl">
        <label>
          <input type="radio" name="signal" value="red">
          红色警示点
        </label>
        <label>
          <input type="radio" name="signal" value="orange">
          橙色警示点
        </label>
        <label>
          <input type="radio" name="signal" value="yellow">
          黄色警示点
        </label>
      </div>
    </cdc-map-control>
  </cdc-map>
</template>

<script>
export default {
  name: 'MapControl'
};
</script>

<style scoped>

</style>
