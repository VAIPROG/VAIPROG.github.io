<template>
  <div ref="root" class="glass-menu" @keydown.esc.stop="close(true)" @focusout="onBlur">
    <button
      ref="trigger"
      type="button"
      data-glass-host="menu"
      aria-haspopup="menu"
      :aria-label="label"
      :aria-expanded="open"
      :aria-controls="mounted ? id : undefined"
      @click="open ? close(true) : show()"
      @keydown.down.prevent="show(0)"
      @keydown.up.prevent="show(items.length - 1)"
    >
      <canvas ref="anchor" aria-hidden="true" /><span><slot /></span>
    </button>
    <div
      v-if="mounted"
      :id="id"
      ref="panel"
      class="glass-options"
      data-glass-popup
      data-glass-skip
      :data-glass-off="!morph ? '' : undefined"
      :data-open="open ? '' : undefined"
      :data-ending-style="!open ? '' : undefined"
      data-side="bottom"
      :inert="!open"
    >
      <canvas ref="surface" aria-hidden="true" />
      <span ref="hold" aria-hidden="true" data-glass-hold @animationend="finish" />
      <span ref="shadow" aria-hidden="true" data-glass-card-shadow />
      <div role="menu" :aria-label="label" data-glass-list @keydown="move">
        <button
          v-for="item in items"
          :key="item.value"
          type="button"
          data-glass-item
          role="menuitemradio"
          :aria-checked="item.value === current"
          tabindex="-1"
          @click="pick(item.value)"
        >
          <i v-if="item.color" :style="{ background: item.color }" />{{ item.name }}
          <Check v-if="item.value === current" :size="15" />
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, shallowRef, onMounted, onBeforeUnmount, nextTick, useId } from 'vue';
import { Check } from 'lucide-vue-next';
import type { GlassPopup } from './popup';
const props = defineProps<{
  label: string;
  current: string;
  items: { value: string; name: string; color?: string }[];
}>();
const emit = defineEmits<{ select: [value: string, origin?: HTMLButtonElement] }>();
const id = useId();
const root = ref<HTMLElement>(),
  trigger = ref<HTMLButtonElement>(),
  panel = ref<HTMLElement>();
const anchor = ref<HTMLCanvasElement>(),
  surface = ref<HTMLCanvasElement>(),
  hold = ref<HTMLElement>(),
  shadow = ref<HTMLElement>();
const open = ref(false),
  mounted = ref(false),
  morph = shallowRef<GlassPopup>();
let releaseTrigger: (() => void) | undefined, releasePanel: (() => void) | undefined;
let timeout = 0,
  disposed = false;
const choices = () => Array.from(panel.value?.querySelectorAll('button') ?? []);
function connectPanel() {
  if (!morph.value || !surface.value || !open.value || releasePanel) return;
  releasePanel = morph.value.setPanel(surface.value, hold.value!, shadow.value!);
}
async function show(index = props.items.findIndex((item) => item.value === props.current)) {
  clearTimeout(timeout);
  mounted.value = true;
  open.value = true;
  await nextTick();
  if (!panel.value || !open.value) return;
  panel.value.style.right = '0px';
  const box = panel.value.getBoundingClientRect();
  panel.value.style.right = Math.min(0, box.left - 8) + 'px';
  connectPanel();
  choices()[Math.max(index, 0)]?.focus({ preventScroll: true });
}
function finish() {
  if (open.value) return;
  clearTimeout(timeout);
  releasePanel?.();
  releasePanel = undefined;
  mounted.value = false;
}
function close(restore = false) {
  if (!open.value) return;
  open.value = false;
  if (restore) trigger.value?.focus({ preventScroll: true });
  timeout = window.setTimeout(finish, morph.value ? 850 : 140);
}
function pick(value: string) {
  close(true);
  emit('select', value, trigger.value);
}
function move(event: KeyboardEvent) {
  const list = choices(),
    i = list.indexOf(document.activeElement as HTMLButtonElement);
  const to: Record<string, number> = {
    ArrowDown: (i + 1) % list.length,
    ArrowUp: (i + list.length - 1) % list.length,
    Home: 0,
    End: list.length - 1,
  };
  if (event.key in to) {
    event.preventDefault();
    list[to[event.key]]?.focus({ preventScroll: true });
  }
}
function onBlur(e: FocusEvent) {
  if (e.relatedTarget && !root.value?.contains(e.relatedTarget as Node)) close();
}
function outside(e: PointerEvent) {
  if (!root.value?.contains(e.target as Node)) close();
}
onMounted(async () => {
  document.addEventListener('pointerdown', outside, true);
  if (
    matchMedia(
      '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)',
    ).matches
  )
    return;
  const [popup, engine, layer] = await Promise.all([
    import('./popup'),
    import('./engine'),
    import('./layer'),
  ]);
  if (disposed || !anchor.value || !engine.getGlassEngine()) return;
  if (!document.getElementById('glass-popup-css')) {
    const style = document.createElement('style');
    style.id = 'glass-popup-css';
    style.textContent = popup.popupCss;
    document.head.append(style);
  }
  if (!document.getElementById('liquid-glass-styles')) {
    const style = document.createElement('style');
    style.id = 'liquid-glass-styles';
    style.textContent = layer.GLASS_CSS;
    document.head.append(style);
  }
  morph.value = popup.createMorph(false, 'grow', 'top');
  morph.value.setSurface('hybrid');
  releaseTrigger = morph.value.setTrigger(anchor.value);
  connectPanel();
});
onBeforeUnmount(() => {
  disposed = true;
  document.removeEventListener('pointerdown', outside, true);
  clearTimeout(timeout);
  releasePanel?.();
  releaseTrigger?.();
});
</script>
<style scoped>
.glass-menu {
  position: relative;
  color: white;
  font: 500 13px/1.25 var(--font-body);
}
.glass-menu button {
  color: inherit;
  font: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  border: 0;
  background: transparent;
}
.glass-menu > button {
  position: relative;
  isolation: isolate;
  border-radius: 99px;
  height: 30px;
  min-width: 36px;
  padding: 0 9px;
  justify-content: center;
  border: 1px solid #ffffff42;
  background: #ffffff17;
  box-shadow: inset 0 1px 1px #fff5;
}
.glass-menu > button span {
  display: flex;
}
.glass-menu canvas {
  position: absolute;
  z-index: -1;
  width: 0;
  height: 0;
  max-width: none;
  pointer-events: none;
}
.glass-options {
  position: absolute;
  isolation: isolate;
  right: 0;
  top: calc(100% + 8px);
  width: 210px;
  max-width: calc(100vw - 16px);
  padding: 6px;
  border-radius: 21px;
  z-index: 2;
}
.glass-menu .glass-options[data-glass-off] {
  background: #171a32e8;
  backdrop-filter: blur(18px);
  border: 1px solid #ffffff44;
  box-shadow:
    inset 0 1px #fff4,
    0 16px 35px #06092366;
  transform-origin: top right;
  animation: grow 0.26s cubic-bezier(0.2, 1.28, 0.4, 1);
}
.glass-options[data-glass-off][data-ending-style] {
  opacity: 0;
  scale: 0.94;
  transition: 0.13s;
}
.glass-options [role='menu'] {
  max-height: calc(100dvh - 90px);
  overflow: auto;
}
.glass-options button {
  width: 100%;
  text-align: left;
  padding: 9px 12px;
  border-radius: 15px;
  gap: 10px;
}
.glass-options button:is(:hover, :focus-visible) {
  background: #1875ea;
  color: #fff;
  outline: none;
}
.glass-options i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
}
.glass-options svg {
  margin-left: auto;
}
@keyframes grow {
  from {
    opacity: 0;
    transform: scale(0.3, 0.12);
  }
}
@media (prefers-reduced-motion: reduce) {
  .glass-menu .glass-options[data-glass-off] {
    animation: none;
    transition: none;
  }
}
.glass-options[data-glass-tone='light'] {
  color: #121524;
}
.glass-menu > button:hover {
  background-color: #ffffff32;
}
.glass-menu > button:active:not([data-glass-ready]) {
  scale: 0.93;
}
.glass-options [data-glass-hold],
.glass-options [data-glass-card-shadow] {
  position: absolute;
  pointer-events: none;
}
@media (max-width: 480px) {
  .glass-menu > button {
    padding: 0 6px;
    min-width: 30px;
  }
}
</style>
