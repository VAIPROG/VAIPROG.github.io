<template>
  <div class="search-space" :class="{ expanded: open, windows: !mac }" @focusout="blur">
    <div
      ref="host"
      class="search-surface"
      :data-glass-host="mac ? 'search' : undefined"
      :class="{ apart }"
      :style="{ height: height + 'px' }"
    >
      <canvas v-if="mac" ref="canvas" aria-hidden="true" />
      <div class="clip">
        <div class="search-line">
          <Search v-if="mac" :size="17" aria-hidden="true" />
          <button v-else class="query-action" type="button" :aria-label="placeholder" @click="searchAction">
            <Search :size="15" aria-hidden="true" />
          </button>
          <input
            ref="input"
            v-model="query"
            :placeholder="placeholder"
            type="search"
            :aria-label="placeholder"
            role="combobox"
            autocomplete="off"
            :aria-controls="id"
            :aria-expanded="open"
            aria-autocomplete="list"
            :aria-activedescendant="open && rows[index] ? id + '-' + index : undefined"
            @focus="focused = true"
            @input="
              focused = true;
              mode = 'results';
              index = 0;
            "
            @keydown.down.prevent="move(1)"
            @keydown.up.prevent="move(-1)"
            @keydown.esc.stop.prevent="escape"
            @keydown.enter="enter"
          />
          <button
            v-if="query || mode !== 'results' || hasFilter"
            type="button"
            :aria-label="labels.clear"
            @click="clear"
          >
            <X :size="16" />
          </button>
        </div>
        <div :id="id" v-show="open" role="listbox" :aria-label="placeholder" class="choices">
          <div
            v-for="(r, i) in rows"
            :key="r.label + i"
            :id="id + '-' + i"
            role="option"
            :aria-selected="index === i"
            @pointerdown.prevent
            @pointermove="index = i"
            @click="pick(r)"
          >
            <component :is="mode === 'tags' ? Hash : ArrowUpRight" :size="15" /><span>{{ r.label }}</span>
          </div>
          <div v-if="!rows.length" role="status">{{ labels.empty }}</div>
        </div>
      </div>
      <button
        v-for="(item, i) in tools"
        :key="item.mode"
        data-glass-drop=""
        type="button"
        :title="item.label"
        :aria-label="item.label"
        :inert="!apart"
        :style="{ right: (1 - i) * 56 + 'px' }"
        @click="browse(item.mode)"
      >
        <component :is="item.icon" :size="18" />
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, ref, useId, watch, nextTick, onBeforeUnmount } from 'vue';
import { Search, Hash, List, ArrowUpRight, X } from 'lucide-vue-next';
import { usePreferencesStore } from '@/stores/preferences';
type Item = { label: string; href?: string };
const props = withDefaults(
  defineProps<{ placeholder: string; items: Item[]; tags: string[]; hasFilter?: boolean }>(),
  { hasFilter: undefined },
);
const emit = defineEmits<{ reset: []; tag: [tag: string] }>();
const query = defineModel<string>({ required: true });
const store = usePreferencesStore();
const mac = computed(() => store.theme === 'macos26');
const labels = computed(() => {
  const l = (ru: string, en: string, zh: string) =>
    store.locale === 'ru' ? ru : store.locale === 'zh' ? zh : en;
  return {
    clear: l('Очистить', 'Clear', '清除'),
    empty: l('Ничего не найдено', 'No results', '无结果'),
    all: l('Показать список', 'Browse', '浏览'),
    tags: l('Теги', 'Tags', '标签'),
  };
});
const tools = computed(() => [
  { mode: 'browse' as const, icon: List, label: labels.value.all },
  { mode: 'tags' as const, icon: Hash, label: labels.value.tags },
]);
const id = useId(),
  input = ref<HTMLInputElement>(),
  canvas = ref<HTMLCanvasElement>(),
  host = ref<HTMLElement>();
const focused = ref(false),
  index = ref(0),
  mode = ref<'results' | 'tags' | 'browse'>('results');
const open = computed(() => focused.value && (!!query.value.trim() || mode.value !== 'results'));
const apart = computed(() => mac.value && !query.value && !props.hasFilter && !open.value);
const rows = computed<Item[]>(() =>
  mode.value === 'tags' ? [...new Set(props.tags)].filter(Boolean).map((label) => ({ label })) : props.items,
);
function browse(value: 'tags' | 'browse') {
  mode.value = value;
  index.value = 0;
  focused.value = true;
  input.value?.focus();
}
function blur(e: FocusEvent) {
  if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
    focused.value = false;
    mode.value = 'results';
  }
}
function clear() {
  query.value = '';
  emit('reset');
  mode.value = 'results';
  index.value = 0;
  input.value?.focus();
}
function escape() {
  if (open.value) {
    focused.value = false;
    mode.value = 'results';
  } else clear();
}
function move(delta: number) {
  if (!open.value) {
    browse('browse');
    index.value = delta > 0 ? 0 : Math.max(0, rows.value.length - 1);
  } else if (rows.value.length) index.value = (index.value + delta + rows.value.length) % rows.value.length;
  nextTick(() => document.getElementById(id + '-' + index.value)?.scrollIntoView({ block: 'nearest' }));
}
function searchAction() {
  if (query.value.trim() && rows.value[index.value]) pick(rows.value[index.value]);
  else browse("browse");
}
function enter(e: KeyboardEvent) {
  if (!e.isComposing && open.value && rows.value[index.value]) {
    e.preventDefault();
    pick(rows.value[index.value]);
  }
}
function pick(r: Item) {
  if (r.href) {
    if (r.href.startsWith("#")) { clear(); input.value?.blur(); }
    location.assign(r.href);
    return;
  }
  if (mode.value === 'tags' && props.hasFilter !== undefined) emit('tag', r.label);
  else query.value = r.label;
  mode.value = 'results';
  focused.value = false;
  input.value?.focus();
  focused.value = false;
}
const rest = computed(() => (mac.value ? 48 : 32));
const height = ref(rest.value);
let raf = 0,
  velocity = 0;
watch(
  [open, () => rows.value.length, rest, apart],
  ([show, n, h], _, cleanup) => {
    const goal = h + (show ? Math.min(5, Math.max(1, n)) * 36 + 10 : 0);
    cancelAnimationFrame(raf);
    host.value?.dispatchEvent(new Event('glass-measure'));
    if (!mac.value || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      height.value = goal;
      velocity = 0;
      return;
    }
    // Liquid Glass UI GlassSearch opening and closing springs.
    const [mass, k, damping] = show ? [7, 586, 132] : [4, 307, 132];
    let last = performance.now();
    const step = (t: number) => {
      const dt = Math.min(1 / 30, (t - last) / 1000);
      last = t;
      velocity += ((k * (goal - height.value) - damping * velocity) / mass) * dt;
      height.value += velocity * dt;
      if (Math.abs(goal - height.value) < 0.4 && Math.abs(velocity) < 3) {
        height.value = goal;
        velocity = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    };
    const timer = window.setTimeout(
      () => {
        raf = requestAnimationFrame(step);
      },
      show ? 91 : 0,
    );
    cleanup(() => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    });
  },
  { flush: 'post' },
);
watch(
  canvas,
  (node, _, cleanup) => {
    if (
      !node ||
      matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce)').matches
    )
      return;
    let stop: (() => void) | undefined;
    let disposed = false;
    cleanup(() => {
      disposed = true;
      stop?.();
    });
    import('../macos/liquid/layer').then(({ mountLayer }) => {
      if (disposed) return;
      stop = mountLayer(node, {
        surface: 'hybrid',
        tint: 0.74,
        blur: 3.5,
        restHeight: 48,
        swell: false,
        readDroplet: () => (apart.value ? 'apart' : 'merged'),
        optics: {
          outlineColor: '#000',
          outlineAlpha: 0.13,
          outlineWidth: 0.85,
          inner: 0.25,
          reflection: 0.25,
          caustic: 0.25,
          rim: 0.75,
          mirror: 0.25,
          saturation: 2,
          shadow: 1.74,
          shadowSoftness: 4.17,
          shadowOffset: 1.82,
          shadowFlush: true,
        },
      });
    });
  },
  { flush: 'post' },
);
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>
<style scoped>
.search-space {
  height: 48px;
  width: min(100%, 590px);
  position: relative;
  margin: 22px 0 26px;
  z-index: 2;
  --line: 48px;
}
.search-space.expanded {
  z-index: 20;
}
.search-surface {
  position: absolute;
  inset: 0 0 auto;
  isolation: isolate;
  border-radius: 24px;
  color: white;
}
canvas {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  max-width: none;
  width: 0;
  height: 0;
}
.clip {
  height: 100%;
  border-radius: inherit;
  overflow: hidden;
}
.search-surface:not([data-glass-ready]) :is(.clip, [data-glass-drop]) {
  background: linear-gradient(145deg, #ffffff1f, transparent 70%), #151930bf;
  box-shadow:
    inset 0 1px 1px #ffffff91,
    inset 0 -1px 1px #fff5,
    0 6px 16px #0002;
  backdrop-filter: blur(18px) saturate(160%);
}
@media (pointer: coarse), (max-width: 768px) {
  .search-space:not(.expanded) .search-surface:not([data-glass-ready]) :is(.clip,[data-glass-drop]) {backdrop-filter:none}
}
.search-surface:not([data-glass-ready]).apart .clip {
  margin-right: 112px;
}
.search-line {
  height: var(--line);
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 0 14px;
}
.apart[data-glass-ready] .search-line {
  padding-right: 126px;
}
.search-line input {
  flex: 1;
  width: 0;
  min-width: 0;
  font: 500 15px var(--font-body);
  border: 0;
  background: none;
  outline: 0;
  color: inherit;
}
input::placeholder {
  color: #ffffffb8;
}
input::-webkit-search-cancel-button {
  display: none;
}
button {
  padding: 0;
  display: grid;
  place-items: center;
  color: inherit;
  background: transparent;
  cursor: pointer;
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
}
button[data-glass-drop] {
  position: absolute;
  top: 0;
  width: 48px;
  height: 48px;
  translate: var(--glass-drop-x, 0) 0;
  scale: var(--glass-drop-size, 1);
  opacity: var(--glass-drop-out, 1);
  transition: opacity 0.18s;
}
.search-surface:not(.apart) button[data-glass-drop] {
  opacity: 0;
  pointer-events: none;
}
button:hover {
  background-color: #ffffff30;
}
.choices {
  padding: 4px 6px 6px;
  max-height: 190px;
  overflow: auto;
  overscroll-behavior: contain;
}
.choices div {
  height: 36px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 12px;
  border-radius: 14px;
  font-size: 14px;
  cursor: pointer;
}
.expanded:not(.windows) .choices {
  background: linear-gradient(#10173138, #101731ac);
}
.choices span {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.choices [aria-selected='true'] {
  background: #226cd8;
}
.search-space:not(.windows) .search-line:focus-within > svg {
  color: #8fcbff;
}
.search-space:not(.windows) .search-line input:focus {
  caret-color: #8fcbff;
  outline: none;
}
@media (pointer: fine), (forced-colors: active) {
  .search-space:not(.windows) .search-line input:focus-visible {
    box-shadow: 0 2px #8fcbff;
  }
}
@media (forced-colors: active) {
  .search-space:not(.windows) .search-line input:focus-visible {outline: 1px solid Highlight}
}
.windows {
  --line: 32px;
  height: 32px;
}
.windows .search-surface {
  border-radius: 4px;
}
.windows .search-surface .clip {
  background: #28282def;
  box-shadow:
    inset 0 -1px #ffffff85,
    inset 0 0 0 1px #ffffff12;
}
.windows .search-surface:focus-within .clip {
  outline: 0;
  box-shadow:
    inset 0 -2px #60cdff,
    0 5px 18px #0004;
}
.windows .choices div {
  border-radius: 4px;
}
.windows .choices [aria-selected='true'] {
  background: #ffffff17;
  box-shadow: inset 3px 0 #60cdff;
}
.windows button[data-glass-drop] {
  display: none;
}
@media (prefers-reduced-transparency: reduce) {
  .search-space .search-surface .clip {
    background: #16182e;
    backdrop-filter: none;
  }
}
</style>
