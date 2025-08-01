<template>
  <div class="mask">
    <div class="popup mapboxgl-ctrl-group">
      <div class="popup-header">切换地图</div>
      <button
        class="mapboxgl-popup-close-button"
        type="button"
        aria-label="Close popup"
        @click="$emit('close')">×</button>
      <div class="popup-body">
        <h3>注记</h3>
        <BaseMapPopupList
          :list="names"
          v-model="nameId"/>
        <h3>地图</h3>
        <BaseMapPopupList
          :list="bases"
          v-model="baseId"/>
      </div>
      <div class="popup-footer">
        <button
          type="button"
          @click="$emit('confirm', { nameId, baseId })">确定</button>
      </div>
    </div>
  </div>
</template>

<script>
import sources from '../plugin/sources.json';
import BaseMapPopupList from './BaseMapPopupList';

export default {
  name: 'BaseMapPopup',
  components: {
    BaseMapPopupList
  },
  data() {
    const yztGdgovCn = window.localStorage.getItem('yzt.gdgov.cn');
    const { nameId = sources.nameDefault, baseId = sources.baseDefault } = yztGdgovCn ? JSON.parse(yztGdgovCn) : {}
    return {
      nameId,
      baseId,
      names: sources.names,
      bases: sources.bases
    }
  }
};
</script>

<style scoped lang="less">
.mask {
  position: absolute;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  background-color: rgba(255, 255, 255, .15);
  z-index: 3;
}
.popup {
  position: absolute;
  width: 60%;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 100;
  display: grid;
  grid-template-rows: 30px auto 40px;
  height: 80%;

  &-header {
    padding: 0 15px;
    margin: 0;
    border-bottom: 1px solid #ddd;
    height: 30px;
    line-height: 30px;
    box-sizing: border-box;
    font-size: 14px;
  }

  &-footer {
    padding: 5px 15px;
    border-top: 1px solid #ddd;
    text-align: right;

    button {
      cursor: pointer;
      height: 30px;
      border: 1px solid #ccc;
      background-color: #fff;
      padding: 0 10px;
      border-radius: 4px;
      &:hover {
        background-color: rgba(0, 0, 0, .05);
      }
    }
  }

  &-body {
    padding: 5px;
    overflow-y: auto;
    h3 {
      font-weight: 400;
      font-size: 12px;
      margin: 0 0 5px 0;
      padding: 0 10px;
      color: #999;
    }
  }
}
</style>
