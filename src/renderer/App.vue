<script setup lang="ts">
import { watchEffect } from 'vue'

import { registry, state } from './registry.js'
import { THEMES } from './settings.js'

watchEffect(() => {
  document.documentElement.style.colorScheme = THEMES[state.value.settings.theme]
})
</script>

<template>
  <h1>caelus-electron-template</h1>

  <section>
    <h2>Commands</h2>
    <button
      v-for="r in registry.all()"
      :key="r.name"
      :title="r.command.description"
      @click="registry.invoke(r.name, {})"
    >
      {{ r.name }}
    </button>
  </section>

  <section>
    <h2>Bindings</h2>
    <table>
      <tr v-for="[chord, name] in state.table" :key="chord">
        <td>
          <kbd>{{ chord }}</kbd>
        </td>
        <td>{{ name }}</td>
      </tr>
    </table>
  </section>

  <section>
    <h2>Config</h2>
    <p>{{ state.path ?? 'No config file: running on defaults.' }}</p>
    <p>theme: {{ state.settings.theme }}</p>
    <p v-if="state.error" class="error">{{ state.error }}</p>
  </section>
</template>

<style>
body {
  font:
    15px/1.5 system-ui,
    sans-serif;
  max-width: 48rem;
  margin: 2rem auto;
  padding: 0 1rem;
}
h2 {
  font-size: 1rem;
  margin: 1.5rem 0 0.5rem;
}
button {
  margin-right: 0.5rem;
}
td {
  padding-right: 1rem;
}
.error {
  color: #b00;
}
</style>
