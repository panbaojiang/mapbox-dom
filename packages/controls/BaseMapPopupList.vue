<template>
  <ul class="list">
    <li
      v-for="item in list"
      :key="item.id">
      <label>
        <input type="radio" v-model="thisId" :value="item.id"/>
        <div class="select">
          <img
            :src="srcRequire(item.img)"
            :alt="item.title"
            :title="item.title">
        </div>
        <p :title="item.title">{{item.title}}</p>
      </label>
    </li>
  </ul>
</template>

<script>
export default {
  name: 'BaseMapPopupList',
  props: ['list', 'id'],
  model: {
    prop: 'id',
    event: 'change'
  },
  computed: {
    thisId: {
      get() {
        return this.id;
      },
      set(v) {
        this.$emit('change', v);
      }
    }
  },
  methods: {
    srcRequire(url) {
      const src = url || 'none';
      return require(`../images/${src}.png`);
    }
  }
};
</script>

<style scoped lang="less">
.list {
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;

  li {
    list-style: none;
    text-align: center;
    margin: 0 10px 10px;
    label {
      cursor: pointer;
      display: block;

      p {
        width: 80px;
        margin: 4px 0 0 0;
        overflow: hidden;
        text-overflow: ellipsis;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        line-height: 1.5;
      }
      .select {
        width: 80px;
        height: 80px;
        border-radius: 6px;
        overflow: hidden;

        img {
          display: block;
          width: 100%;
          height: 100%;
        }
      }
      input[type=radio] {
        display: none;

        & + .select {
          border: 1px solid #ccc;
          padding: 1px;
        }
        &:checked + .select {
          border: 2px solid #4468f2;
          padding: 0;
          position: relative;

          &:after {
            content: "\2714";
            position: absolute;
            top: 0;
            right: 0;
            color: #fff;
            line-height: 1;
            font-size: 12px;
          }
          &:before {
            content: "";
            position: absolute;
            top: -15px;
            right: -15px;
            background-color: #4468f2;
            width: 30px;
            height: 30px;
            transform: rotate(45deg);
          }
        }
      }
    }
  }

}
</style>
