<template>
  <div class="tab-window" ref="viewport">
    <div class="tab-track" data-glass-host="tabs" ref="track" @keydown="navigate">
      <canvas ref="base" aria-hidden="true" />
      <canvas ref="lens" class="lens" aria-hidden="true" />
      <span aria-hidden="true" class="selection" :style="placement" />
      <a
        v-for="link in links"
        :key="link.href"
        :href="link.href"
        data-glass-tab
        :aria-current="active === link.href ? 'location' : undefined"
        @click="activate(link.href)"
      >
        <span v-if="active === link.href" data-glass-highlight aria-hidden="true" />
        <span>{{ link.name }}</span>
      </a>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch, ref } from 'vue';
const props = defineProps<{ links: { name: string; href: string }[] }>();
const lens = ref<HTMLCanvasElement>(),
  base = ref<HTMLCanvasElement>(),
  track = ref<HTMLElement>(),
  viewport = ref<HTMLElement>();
const active = ref('#hero');
const placement = ref({});
const sync = { current: null as null | ((slide: boolean) => void) };
const anchors = () => Array.from(track.value?.querySelectorAll('a') ?? []);
let disposed = false,
  frame = 0,
  wait = 0;
let releaseLens: (() => void) | undefined, releaseBase: (() => void) | undefined, resize: ResizeObserver;
function place() {
  const a = anchors().find((a) => a.hash === active.value);
  if (!a || !viewport.value) return;
  placement.value = { width: a.offsetWidth + 'px', transform: 'translateX(' + a.offsetLeft + 'px)' };
  sync.current?.(true);
  const v = viewport.value;
  if (a.offsetLeft < v.scrollLeft || a.offsetLeft + a.offsetWidth > v.scrollLeft + v.clientWidth)
    v.scrollLeft = a.offsetLeft - (v.clientWidth - a.offsetWidth) / 2;
}
function follow() {
  frame = 0;
  if (wait) return;
  let next = '#hero';
  for (const link of props.links) {
    if (!link.href.startsWith('#')) continue;
    const section = document.getElementById(link.href.slice(1));
    if (section && section.getBoundingClientRect().top <= Math.min(180, innerHeight * 0.28)) next = link.href;
  }
  active.value = next;
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(follow);
}
function activate(href: string) {
  if (!href.startsWith('#')) return;
  active.value = href;
  clearTimeout(wait);
  wait = window.setTimeout(() => {
    wait = 0;
    follow();
  }, 900);
}
function navigate(e: KeyboardEvent) {
  const all = anchors(),
    i = all.indexOf(e.target as HTMLAnchorElement);
  if (i < 0) return;
  const target: Record<string, number> = {
    ArrowRight: (i + 1) % all.length,
    ArrowLeft: (i + all.length - 1) % all.length,
    Home: 0,
    End: all.length - 1,
  };
  if (e.key in target) {
    e.preventDefault();
    all[target[e.key]]?.focus();
  }
}
watch([active, () => props.links], place, { flush: 'post' });
onMounted(async () => {
  follow();
  place();
  resize = new ResizeObserver(place);
  resize.observe(track.value!);
  window.addEventListener('scroll', schedule, { passive: true });
  if (
    matchMedia(
      '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)',
    ).matches
  )
    return;
  const [layer, slider] = await Promise.all([import('./layer'), import('./lens')]);
  if (disposed) return;
  releaseBase = layer.mountLayer(base.value!, {
    surface: 'hybrid',
    swell: false,
    optics: { pointerLight: false },
  });
  releaseLens = slider.mountLens(lens.value!, sync);
});
onBeforeUnmount(() => {
  disposed = true;
  resize?.disconnect();
  clearTimeout(wait);
  cancelAnimationFrame(frame);
  window.removeEventListener('scroll', schedule);
  releaseLens?.();
  releaseBase?.();
});
</script>
<style scoped>
.tab-window {
  min-width: 0;
  max-width: 100%;
  margin-right: auto;
  scrollbar-width: none;
}
.tab-track {
  position: relative;
  display: flex;
  align-items: center;
  width: max-content;
  isolation: isolate;
  background: #ffffff16;
  border-radius: 999px;
  padding: 3px;
  box-shadow:
    inset 0 1px 1px #ffffff56,
    inset 0 -1px 1px #ffffff35;
}
canvas {
  position: absolute;
  z-index: -1;
  width: 0;
  height: 0;
  max-width: none;
  pointer-events: none;
}
.lens {
  z-index: 30;
}
a {
  position: relative;
  display: flex;
  align-items: center;
  color: #f4f6ff;
  white-space: nowrap;
  font: 500 13px/28px var(--font-body);
  padding: 0 10px;
  border-radius: 999px;
  text-decoration: none;
  user-select: none;
}
a:hover {
  background: #ffffff16;
}
a:focus-visible {
  outline: 2px solid #93ccff;
  outline-offset: -2px;
}
.selection,
[data-glass-highlight] {
  position: absolute;
  inset: 0;
  background: #ffffff30;
  border-radius: 999px;
  pointer-events: none;
  box-shadow:
    inset 0 1px 1px #ffffff8c,
    inset 0 -1px 1px #ffffff5c,
    0 1px 5px #0002;
}
.selection {
  left: 0;
  top: 3px;
  bottom: 3px;
  right: auto;
  transition:
    transform 0.42s cubic-bezier(0.24, 1.26, 0.37, 1),
    width 0.32s;
}
[data-glass-highlight] {
  background: #656b85;
}
a span:last-child {
  position: relative;
  z-index: 20;
}
.tab-track:not([data-glass-ready]) [data-glass-highlight],
[data-glass-moving] [data-glass-highlight],
[data-glass-ready] .selection {
  opacity: 0;
}
@media (max-width: 1360px) {
  .tab-window {
    overflow: auto;
    border-radius: 20px;
  }
  a {
    padding: 0 7px;
    font-size: 12px;
  }
}
@media (max-width: 768px) {
  .tab-window {
    order: 5;
    flex: 0 0 100%;
    overflow: auto;
  }
  a {
    padding: 0 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .selection {
    transition: none;
  }
}
</style>
