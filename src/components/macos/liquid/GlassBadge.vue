<template>
  <span
    v-if="store.theme === 'macos26'"
    class="glass-badge"
    :style="{ backgroundColor: color }"
    data-glass-host="badge"
  >
    <canvas ref="canvas" aria-hidden="true" />
    <span class="caption">{{ text }}</span>
  </span>
  <component v-else-if="store.theme==='win11'" is="fluent-badge" appearance="tint" shape="rounded">{{text}}</component>
  <span v-else
    ><slot>{{ text }}</slot></span
  >
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';
import { usePreferencesStore } from '@/stores/preferences';
const store = usePreferencesStore();
const props = defineProps<{ text: string; color: string }>();
const canvas = ref<HTMLCanvasElement>();
watch(
  [canvas, () => props.text, () => props.color],
  ([el, text], _, cleanup) => {
    if (
      !el ||
      matchMedia(
        '(pointer: coarse), (max-width: 768px), (prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)',
      ).matches
    )
      return;
    let stop: (() => void) | undefined,
      generation = 0;
    const observer = new IntersectionObserver(async (entries) => {
      const entry = entries[entries.length - 1];
      const nonce = ++generation;
      stop?.();
      stop = undefined;
      if (!entry.isIntersecting) return;
      const kit = await import('./badge');
      if (nonce === generation && el.isConnected) stop = kit.mountBadge(el, text, 0.26);
    });
    observer.observe(el.parentElement!);
    cleanup(() => {
      generation++;
      observer.disconnect();
      stop?.();
    });
  },
  { flush: 'post' },
);
</script>
<style scoped>
.glass-badge[data-glass-host] {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 60px;
  width: max-content;
  height: 23px;
  padding: 0 11px;
  box-shadow:
    inset 0 1px 1px #fffa,
    inset 0 -1px 2px #ffffff55,
    0 2px 5px #0002;
  border: 0;
  border-radius: 99px;
  white-space: nowrap;
  color: white;
  font: 600 11px/1 var(--font-body);
  letter-spacing: 0;
  text-transform: none;
  pointer-events: none;
}
canvas {
  position: absolute;
  max-width: none;
  pointer-events: none;
  width: 0;
  height: 0;
}
[data-glass-ready] .caption {
  opacity: 0;
}
</style>
