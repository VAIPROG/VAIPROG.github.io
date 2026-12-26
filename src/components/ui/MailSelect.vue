<template>
  <div ref="root" class="mail-select" @focusout="blur">
    <button
      type="button"
      :data-glass-host="mac ? '' : undefined"
      id="mail-topic"
      role="combobox"
      :aria-label="label + ': ' + topic(model.label) + ', ' + model.email"
      :aria-expanded="open"
      :aria-controls="present ? id : undefined"
      :aria-activedescendant="open ? id + '-' + active : undefined"
      @click="open ? close() : show(selected)"
      @keydown="key"
    >
      <canvas v-if="mac" ref="anchor" aria-hidden="true" />
      <component :is="model.icon" :size="19" :style="{ '--tone': model.color }" class="mark" />
      <span
        >{{ topic(model.label) }}<small>{{ model.email }}</small></span
      >
      <ChevronsUpDown :size="17" />
    </button>
    <div
      v-if="present"
      class="mail-popup"
      :data-glass-popup="mac ? '' : undefined"
      data-glass-skip
      :data-glass-off="!morph ? '' : undefined"
      :data-open="open ? '' : undefined"
      :data-ending-style="!open ? '' : undefined"
      data-side="bottom"
      :inert="!open"
    >
      <template v-if="mac">
        <canvas ref="surface" aria-hidden="true" />
        <span ref="hold" aria-hidden="true" data-glass-hold @animationend="finish" />
        <span ref="shadow" aria-hidden="true" data-glass-card-shadow />
      </template>
      <div :id="id" class="mail-list" role="listbox" :aria-label="label" @mousedown.prevent>
        <div
          v-for="(item, i) in items"
          :key="item.email"
          :id="id + '-' + i"
          role="option"
          :data-highlighted="i === active ? '' : undefined"
          :style="{ '--glass-i': i }"
          :aria-selected="i === selected"
          :class="{ cursor: i === active }"
          @pointermove="$event.pointerType === 'mouse' && (active = i)"
          @mousedown.prevent
          @click="pick(i)"
        >
          <component :is="item.icon" :size="17" class="mark" :style="{ '--tone': item.color }" />
          <span
            >{{ topic(item.label) }}<small>{{ item.email }}</small></span
          >
          <Check v-if="i === selected" :size="16" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, nextTick, ref, useId, onMounted, onUnmounted } from 'vue';
import { Check, ChevronsUpDown } from 'lucide-vue-next';
import type { projectEmails } from '@/data/reach';
// Vue port of GlassSelect / useGlassPopup at 38ed8b9 (see liquid-glass-LICENSE.txt).
import { shallowRef, watch } from 'vue';
import { usePreferencesStore } from '@/stores/preferences';
import type { GlassPopup } from '../macos/liquid/popup';
const prefs = usePreferencesStore();
const mac = computed(() => prefs.theme === 'macos26');
const present = ref(false),
  anchor = ref<HTMLCanvasElement>(),
  surface = ref<HTMLCanvasElement>(),
  hold = ref<HTMLElement>(),
  shadow = ref<HTMLElement>(),
  morph = shallowRef<GlassPopup>();
let timer = 0;
watch(
  anchor,
  async (canvas, _, cleanup) => {
    if (!canvas) return;
    const reduced = matchMedia(
      '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)',
    );
    let disposed = false,
      release: (() => void) | undefined;
    function reset() {
      morph.value = undefined;
      release?.();
      release = undefined;
    }
    cleanup(() => {
      disposed = true;
      reduced.removeEventListener('change', setup);
      reset();
    });
    const [popup, engine, layer] = await Promise.all([
      import('../macos/liquid/popup'),
      import('../macos/liquid/engine'),
      import('../macos/liquid/layer'),
    ]);
    function setup() {
      reset();
      if (disposed || reduced.matches || !engine.getGlassEngine()) return;
      for (const [name, css] of [
        ['glass-popup-css', popup.popupCss],
        ['liquid-glass-styles', layer.GLASS_CSS],
      ]) {
        if (document.getElementById(name)) continue;
        const style = document.createElement('style');
        style.id = name;
        style.textContent = css;
        document.head.append(style);
      }
      const m = popup.createMorph(true, 'stretch', 'top');
      m.setSurface('hybrid');
      release = m.setTrigger(canvas!);
      morph.value = m;
    }
    if (!disposed) {
      reduced.addEventListener('change', setup);
      setup();
    }
  },
  { flush: 'post' },
);
watch(
  [surface, morph],
  ([canvas, m], _, cleanup) => {
    if (canvas && m) cleanup(m.setPanel(canvas, hold.value!, shadow.value!));
  },
  { flush: 'post' },
);
function finish() {
  if (!open.value) present.value = false;
}
onUnmounted(() => clearTimeout(timer));

type Account = (typeof projectEmails)[number];
const props = defineProps<{ items: Account[]; topic: (name: string) => string; label: string }>();
const model = defineModel<Account>({ required: true });
const id = useId(),
  root = ref<HTMLDivElement>(),
  open = ref(false),
  active = ref(0);
const selected = computed(() => props.items.findIndex((x) => x.email === model.value.email));
function close() {
  if (!open.value) return;
  open.value = false;
  if (morph.value) timer = window.setTimeout(finish, 900);
  else finish();
}
function blur(e: FocusEvent) {
  if (e.relatedTarget && !root.value?.contains(e.relatedTarget as Node)) close();
}
function outside(e: Event) {
  if (!root.value?.contains(e.target as Node)) close();
}
onMounted(() => document.addEventListener('pointerdown', outside));
onUnmounted(() => document.removeEventListener('pointerdown', outside));
function show(i: number) {
  active.value = Math.max(0, Math.min(i, props.items.length - 1));
  clearTimeout(timer);
  present.value = true;
  open.value = true;
  nextTick(() => document.getElementById(id + '-' + active.value)?.scrollIntoView({ block: 'nearest' }));
}
function pick(i: number) {
  model.value = props.items[i];
  close();
  root.value?.querySelector('button')?.focus({ preventScroll: true });
}
function key(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const i = open.value ? active.value : selected.value;
  switch (e.key) {
    case 'Escape':
      if (!open.value) return;
      close();
      break;
    case 'ArrowDown':
      show(i + 1);
      break;
    case 'ArrowUp':
      show(i - 1);
      break;
    case 'Home':
      show(0);
      break;
    case 'End':
      show(props.items.length - 1);
      break;
    case 'Enter':
    case ' ':
      if (open.value) pick(i);
      else show(i);
      break;
    default:
      if (e.key.length !== 1) return;
      for (let n = 1; n <= props.items.length; n++) {
        const j = (i + n) % props.items.length;
        if (props.topic(props.items[j].label).toLowerCase().startsWith(e.key.toLowerCase())) {
          show(j);
          break;
        }
      }
  }
  e.preventDefault();
  e.stopPropagation();
}
</script>
<style>
.mail-select {
  --curve: 12px;
  --hi: var(--primary);
  --fill: color-mix(in srgb, currentColor 6%, transparent);
  font-size: 14px;
  text-align: left;
}
.mail-select :is(#mail-topic, .mail-list) {
  width: 100%;
  box-sizing: border-box;
  position: relative;
  isolation: isolate;
  color: inherit;
  border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
  border-radius: var(--curve);
  background: var(--fill);
  font: inherit;
}
.mail-select :is(#mail-topic, [role='option']) {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 10px;
  cursor: pointer;
  text-align: left;
}
.mail-select span {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  line-height: 1.25;
  font-weight: 600;
}
.mail-select small {
  display: block;
  font: 400 12px/1.45 system-ui;
  opacity: 0.83;
  user-select: text;
}
.mail-select .mark {
  flex: none;
  color: inherit;
  padding: 5px;
  box-sizing: content-box;
  background: color-mix(in srgb, var(--tone) 24%, transparent);
  border-radius: min(9px, var(--curve));
}
.mail-select .mail-list {
  max-height: min(32dvh, 222px);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  padding: 4px;
  margin-top: 6px;
  transform-origin: top;
}
.mail-select [role='option'] {
  border-radius: max(0px, calc(var(--curve) - 5px));
}
.mail-select [role='option'].cursor {
  background: color-mix(in srgb, var(--hi) 25%, transparent);
}
html[data-theme='macos26'] .mail-select {
  --curve: 21px;
  --hi: #54acff;
  --fill: linear-gradient(155deg, #ffffff21, #879cff14);
}
html[data-theme='macos26'] .mail-select :is(#mail-topic, .mail-list) {
  box-shadow:
    inset 0 1px 2px #fff8,
    inset 0 -2px 4px #fff2,
    0 5px 13px #07092233;
  backdrop-filter: blur(14px) saturate(155%);
}
html[data-theme='win11'] .mail-select {
  --curve: 5px;
  --hi: #60cdff;
}
html[data-theme='win11'] #mail-topic[aria-expanded='true'] {
  border-bottom: 2px solid #60cdff;
}
html:is([data-theme='terminal'], [data-theme='modern'], [data-theme='macclassic'], [data-theme='win95'])
  .mail-select {
  --curve: 0px;
}
html[data-theme='win95'] .mail-select :is(#mail-topic, .mail-list) {
  background: var(--field);
  color: var(--field-text);
  box-shadow: var(--bevel-in);
}
html[data-theme='win95'] .mail-select [role='option'].cursor {
  background: navy;
  color: white;
}
html[data-theme='macclassic'] .mail-select [role='option'].cursor {
  background: var(--ink);
  color: var(--paper);
}
html[data-theme='terminal'] .mail-select {
  color: var(--primary);
  font-family: monospace;
}
html[data-theme='modern'] #mail-topic {
  border-left: 4px solid var(--accent);
}
html[data-theme='snackers'] .mail-select {
  --curve: 18px;
  --hi: #ffae51;
}
.mail-select canvas {
  position: absolute;
  z-index: -1;
  width: 0;
  height: 0;
  max-width: none;
  pointer-events: none;
}
html[data-theme='macos26'] .mail-select {
  position: relative;
  z-index: 3;
  & #mail-topic {
    min-height: 48px;
    padding-block: 5px;
    border-radius: 99px;
    padding-inline: 16px;
    font-size: 15px;
  }
  & [data-glass-tone='light'] {
    color: #111525;
  }
  & .mail-popup {
    position: absolute;
    top: calc(100% + 12px);
    left: 0;
    width: 100%;
    padding: 6px;
    box-sizing: border-box;
    border-radius: 24px;
    isolation: isolate;
  }
  & .mail-popup[data-glass-off] {
    background: #202643f5;
    box-shadow:
      inset 0 1px 2px #fff6,
      0 10px 30px #0005;
    backdrop-filter: blur(16px);
  }
  & .mail-popup .mail-list {
    max-height: min(288px, calc(50dvh - 85px));
    overflow-y: auto;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 18px;
    background: none;
    box-shadow: none;
    backdrop-filter: none;
  }
  & [role='option'] {
    min-height: 40px;
    padding: 5px 14px;
    border-radius: 16px;
  }
  & [role='option'].cursor {
    background: #ffffff1f;
  }
  & [role='option'] span {
    font-weight: 500;
  }
  & [aria-selected='true'] span {
    font-weight: 650;
  }
}
html[data-theme='macos26'] dialog.vai-dialog:has(.mail-select) {
  overflow: visible;
}
@media (max-height: 540px) {
  html[data-theme='macos26'] dialog.vai-dialog:has(.mail-select) {
    overflow: auto;
  }
  html[data-theme='macos26'] .mail-select .mail-popup {
    position: relative;
    top: 0;
    margin-top: 12px;
  }
}
</style>
