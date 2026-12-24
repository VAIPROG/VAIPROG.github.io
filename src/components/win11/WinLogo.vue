<template>
  <svg class="winlogo" viewBox="2 2 20 20" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Start">
    <defs><linearGradient id="win-blue" x2="85%" y2="100%"><stop stop-color="#87faff"/><stop offset="1" stop-color="#008afa"/></linearGradient></defs>
    <rect x="2" y="2" width="9" height="9" fill="url(#win-blue)" />
    <rect x="13" y="2" width="9" height="9" fill="url(#win-blue)" />
    <rect x="2" y="13" width="9" height="9" fill="url(#win-blue)" />
    <rect x="13" y="13" width="9" height="9" fill="url(#win-blue)" />
  </svg>
</template>

<script setup lang="ts"></script>

<style scoped>
.winlogo { width: 23px; height: 23px; display: block; }
</style>
