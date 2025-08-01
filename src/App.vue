<template>
  <div id="app">
    <nav>
      <router-link
        v-for='(r, i) in routes'
        :key='i'
        :to="r.path">{{r.name}}</router-link>
    </nav>
    <router-view />
  </div>
</template>
<script>
import { routes } from '@/router'
export default {
  name: 'App',
  data() {
    return {
      routes
    }
  }
}
</script>
