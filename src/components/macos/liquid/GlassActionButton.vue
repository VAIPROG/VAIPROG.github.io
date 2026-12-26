<template>
  <button type="button" class="folder-action" :class="{ merged }" @click="run">
    <span class="core"><FolderOpen :size="20" /></span>
    <span class="drop"><Check v-if="merged" :size="19" /><ArrowRight v-else :size="18" /></span>
  </button>
</template>
<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';
import { FolderOpen, Check, ArrowRight } from 'lucide-vue-next';
const emit = defineEmits(['advance']);
const merged = ref(false);
let timer = 0;
function run() {
  emit('advance');
  merged.value = true;
  clearTimeout(timer);
  timer = window.setTimeout(() => (merged.value = false), 670);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>
<style scoped>
.reach .drive button.folder-action {
  height: 44px;
  width: 88px;
  padding: 0;
  gap: 0;
  box-shadow: none;
  border: 0;
  background: none;
  isolation: isolate;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.folder-action span {
  display: grid;
  place-items: center;
  height: 42px;
  box-sizing: border-box;
  background:
    radial-gradient(ellipse at 25% 0, #fff7, transparent 64%), linear-gradient(145deg, #3e82ecb0, #2755af99);
  backdrop-filter: blur(13px) saturate(170%);
  border-radius: 30px;
  box-shadow:
    inset 0 1px 2px #fff9,
    inset 0 -2px 4px #a7dfff63,
    0 5px 11px #07103838;
  transition:
    width 0.33s cubic-bezier(0.18, 1.35, 0.46, 1),
    background 0.3s,
    scale 0.25s;
}
.core {
  width: 47px;
  position: absolute;
  left: 0;
}
.drop {
  width: 36px;
  height: 36px !important;
  position: absolute;
  right: 0;
}
.folder-action {
  position: relative;
}
.folder-action:hover .drop {
  scale: 1.08;
}
.merged .core {
  width: 100%;
  padding-right: 36px;
}
.merged .drop {
  background: none;
  box-shadow: none;
  backdrop-filter: none;
}
.merged .drop svg {
  animation: pop-check 0.37s ease-out;
}
@keyframes pop-check {
  from {
    scale: 0.3;
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .folder-action span,
  .merged .drop svg {
    transition: none;
    animation: none;
  }
}
</style>
