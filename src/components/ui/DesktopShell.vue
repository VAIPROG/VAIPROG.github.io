<template>
  <Navigation v-if="store.theme === 'win11'" />
  <div v-if="store.theme === 'macos26'" class="mac-wallpaper" aria-hidden="true"></div>
  <MacosEasterEggs v-if="store.theme === 'macos26'" />
  <Win11EasterEggs v-if="store.theme === 'win11'" />
</template>
<script setup lang="ts">
import { usePreferencesStore } from '@/stores/preferences';
import Navigation from "./Navigation.vue";
import MacosEasterEggs from '../macos/MacosEasterEggs.vue';
import Win11EasterEggs from '../win11/Win11EasterEggs.vue';
const store = usePreferencesStore();
</script>
