<template>
  <Teleport to="body">
    <div v-if="isMac" class="mac">
      <!-- Spotlight -->
      <Transition name="spot-glass">
        <div v-if="spotOpen" class="mac-spot-scrim" :style="{ '--spot-height': spotHeight + 'px', '--spot-top': spotTop + 'px' }" @click.self="spotOpen = false">
          <div v-glass="'spot'" class="mac-spot" role="dialog" aria-label="Spotlight" @keydown.esc="spotOpen = false">
            <div class="mac-spot-bar">
              <span class="mac-spot-ico"><Search /></span>
              <input
                ref="spotInput"
                v-model="query"
                class="mac-spot-input"
                type="text"
                placeholder="Spotlight" aria-label="Spotlight"
                autocomplete="off" enterkeyhint="go"
                @keydown.down.prevent="moveResult(1)"
                @keydown.up.prevent="moveResult(-1)"
                @keydown.enter="openFirst"
                @keydown.esc="spotOpen = false"
              />
              <button type="button" class="spot-close" :aria-label="store.locale === 'ru' ? 'Закрыть' : store.locale === 'zh' ? '关闭' : 'Close'" @click="spotOpen=false"><X :size="16"/></button>
            </div>
            <div v-if="filtered.length" class="mac-spot-results">
              <a
                v-for="(r, i) in filtered"
                :key="r.name"
                :href="r.url.startsWith('#') ? '/' + r.url : r.url"
                :target="r.url.startsWith('#') ? '_self' : '_blank'"
                rel="noopener"
                class="mac-spot-row"
                :class="{ active: i === selected }" @pointerenter="selected=i"
                @click="spotOpen = false"
              >
                <span class="mac-spot-tile" :style="{ background: r.color }"
                  ><component :is="icons[r.name]" :size="18"
                /></span>
                <span class="mac-spot-txt"
                  ><b>{{ r.name }}</b
                  ><small>{{ r.hint }}</small></span
                >
                <span class="mac-spot-kind">{{ r.kind }}</span>
              </a>
            </div>
          </div>
        </div>
      </Transition>

      <!-- About This Mac -->
      <Transition name="mac-fade">
        <div v-if="aboutOpen" class="mac-about-scrim" @click.self="aboutOpen = false">
          <div v-glass="'about'" class="mac-about">
            <div class="mac-about-glyph">✦</div>
            <h3>VAI OS</h3>
            <p class="mac-about-ver">macOS 27 · Liquid Glass</p>
            <dl class="mac-about-specs">
              <div>
                <dt>Chip</dt>
                <dd>VAI M4 “Miku” · 39 cores</dd>
              </div>
              <div>
                <dt>Memory</dt>
                <dd>∞ GB of good vibes</dd>
              </div>
              <div>
                <dt>Startup Disk</dt>
                <dd>vai-rice.space</dd>
              </div>
              <div>
                <dt>Coffee</dt>
                <dd>brewing…</dd>
              </div>
            </dl>
            <button class="mac-about-close" @click="aboutOpen = false">Close</button>
          </div>
        </div>
      </Transition>

      <!-- Dock -->
      <div v-glass="'dock'" ref="dockEl" class="mac-dock">
        <button
          v-for="d in dock"
          :key="d.name"
          class="mac-dock-item"
          :aria-label="d.name"
          :data-label="d.name"
          :class="{
            running:
              d.url === active ||
              (d.name === 'Spotlight' && spotOpen) ||
              (d.name === 'About This Mac' && aboutOpen),
          }"
          @click="d.action ? d.action() : go(d.url)"
        >
          <span class="mac-dock-tile" :style="{ background: d.color }"
            ><component :is="icons[d.name]" :size="23"
          /></span>
        </button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { Search, X, FolderOpen, Users, Globe, BookOpen, Mail, Info, Code2 } from 'lucide-vue-next';
import { vGlass } from './glass';
const icons: Record<string, typeof Search> = {
  Spotlight: Search,
  Projects: FolderOpen,
  Friends: Users,
  Communities: Globe,
  Blog: BookOpen,
  Contact: Mail,
  'About This Mac': Info,
  GitHub: Code2,
};
import { computed, ref, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { usePreferencesStore } from '@/stores/preferences';

const store = usePreferencesStore();
const isMac = computed(() => store.theme === 'macos26');

const dockEl = ref<HTMLElement>();
// Chrome can resize the visible viewport independently of the fixed layout viewport.
watch(dockEl, (el, _, cleanup) => {
  const vv = window.visualViewport;
  if (!el || !vv) return;
  let frame = 0;
  function measure() {
    frame = 0;
    if (!el || !vv) return;
    const covered = Math.abs(vv.scale - 1) < 0.01
      ? Math.max(0, document.documentElement.clientHeight - vv.height - vv.offsetTop)
      : 0;
    el.style.setProperty('--covered', Math.ceil(covered) + 'px');
    el.toggleAttribute('data-keyboard', covered > 140 && !!document.activeElement?.matches('input,textarea,[contenteditable]'));
  }
  function request() { if (!frame) frame = requestAnimationFrame(measure); }
  measure();
  vv.addEventListener('resize', request);
  vv.addEventListener('scroll', request);
  window.addEventListener('resize', request);
  cleanup(() => {
    cancelAnimationFrame(frame);
    vv.removeEventListener('resize', request);
    vv.removeEventListener('scroll', request);
    window.removeEventListener('resize', request);
  });
}, {flush:'post'});

const spotOpen = ref(false);
const aboutOpen = ref(false);
const query = ref('');
const spotInput = ref<HTMLInputElement | null>(null);

const results = [
  {
    name: 'Projects',
    hint: 'What I build',
    kind: 'Section',
    glyph: '{ }',
    color: 'linear-gradient(135deg,#7AA2FF,#4C6FFF)',
    url: '#projects',
  },
  {
    name: 'Friends',
    hint: 'People who inspire',
    kind: 'Section',
    glyph: 'F',
    color: 'linear-gradient(135deg,#C4A2FF,#8B5CF6)',
    url: '#friends',
  },
  {
    name: 'Communities',
    hint: 'Where I hang out',
    kind: 'Section',
    glyph: '◎',
    color: 'linear-gradient(135deg,#6EE7E7,#22C1C3)',
    url: '#communities',
  },
  {
    name: 'Blog',
    hint: 'Notes & updates',
    kind: 'Page',
    glyph: 'B',
    color: 'linear-gradient(135deg,#A78BFA,#7C3AED)',
    url: '/blog/',
  },
  {
    name: 'Contact',
    hint: 'Say hi',
    kind: 'Section',
    glyph: '@',
    color: 'linear-gradient(135deg,#7CF0B0,#10B981)',
    url: '#contact',
  },
  {
    name: 'GitHub',
    hint: 'Open source',
    kind: 'Web',
    glyph: 'G',
    color: 'linear-gradient(135deg,#8b95a5,#2B3137)',
    url: 'https://github.com/VAIPROG',
  },
];
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return results;
  return results.filter((r) => r.name.toLowerCase().includes(q) || r.hint.toLowerCase().includes(q));
});

const dock = [
  {
    name: 'Spotlight',
    glyph: '⌕',
    color: 'linear-gradient(135deg,#eef2ff,#c7d2fe)',
    action: () => (spotOpen.value = true),
  },
  { name: 'Projects', glyph: '{ }', color: 'linear-gradient(135deg,#7AA2FF,#4C6FFF)', url: '#projects' },
  { name: 'Friends', glyph: 'F', color: 'linear-gradient(135deg,#C4A2FF,#8B5CF6)', url: '#friends' },
  { name: 'Communities', glyph: '◎', color: 'linear-gradient(135deg,#6EE7E7,#22C1C3)', url: '#communities' },
  { name: 'Blog', glyph: 'B', color: 'linear-gradient(135deg,#A78BFA,#7C3AED)', url: '/blog/' },
  { name: 'Contact', glyph: '@', color: 'linear-gradient(135deg,#7CF0B0,#10B981)', url: '#contact' },
  {
    name: 'About This Mac',
    glyph: 'ⓘ',
    color: 'linear-gradient(135deg,#FFD27A,#FF9E64)',
    action: () => {
      aboutOpen.value = true;
      store.findEasterEgg('aboutmac');
    },
  },
];

const active = ref('');
function go(url?: string) {
  active.value = url || '';
  if (!url) return;
  if (url.startsWith('#')) {
    const section = document.querySelector(url);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
    else location.assign('/' + url);
  }
  else window.open(url, '_blank', 'noopener');
}
const selected = ref(0);
const spotHeight = ref(window.innerHeight);
const spotTop = ref(0);
watch(query, () => { selected.value = 0 });
function moveResult(delta: number) {
  const count = filtered.value.length;
  if (!count) return;
  selected.value = (selected.value + delta + count) % count;
  nextTick(() => document.querySelector('.mac-spot-row.active')?.scrollIntoView({block:'nearest',behavior:'instant'}));
}
function openFirst() {
  const first = filtered.value[selected.value];
  if (first) {
    go(first.url);
    spotOpen.value = false;
  }
}

watch(spotOpen, (v, _, cleanup) => {
  if (v) {
    store.findEasterEgg('spotlight');
    selected.value = 0;
    const viewport = window.visualViewport;
    function adjust() {
      spotHeight.value = viewport?.height ?? window.innerHeight;
      spotTop.value = viewport?.offsetTop ?? 0;
    }
    adjust();
    viewport?.addEventListener('resize', adjust);
    viewport?.addEventListener('scroll', adjust);
    cleanup(() => {
      viewport?.removeEventListener('resize', adjust);
      viewport?.removeEventListener('scroll', adjust);
    });
    nextTick(() => spotInput.value?.focus({preventScroll:true}));
  } else query.value = '';
});

function onKey(e: KeyboardEvent) {
  if (!isMac.value) return;
  const el = e.target as HTMLElement | null;
  const typing = el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    spotOpen.value = !spotOpen.value;
  } else if (e.key === 'Escape') {
    spotOpen.value = false;
    aboutOpen.value = false;
  } else if (!typing && e.key === '/') {
    e.preventDefault();
    spotOpen.value = true;
  }
}

function toggleSpotlight() {
  spotOpen.value = !spotOpen.value;
}
onMounted(() => {
  window.addEventListener('keydown', onKey);
  window.addEventListener('mac-search', toggleSpotlight);
});
onUnmounted(() => window.removeEventListener('mac-search', toggleSpotlight));
onUnmounted(() => window.removeEventListener('keydown', onKey));
</script>

<style scoped>
.mac {
  font-family: -apple-system, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif;
}

/* ── Dock ── */
.mac-dock {
  position: fixed;
  left: 50%;
  bottom: 6px;
  transform: translateX(-50%);
  z-index: 1200;
  display: flex;
  align-items: flex-end;
  gap: 9px;
  padding: 7px 8px 0;
  height: 55px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 22px;
  backdrop-filter: blur(14px) saturate(1.8);
  box-shadow:
    0 18px 50px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}
.mac-dock-item {
  position: relative;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  transition: transform 0.32s cubic-bezier(0.34, 1.4, 0.4, 1);
  transform-origin: bottom center;
  will-change: transform;
}
.mac-dock-tile {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  color: #0b1030;
  font-weight: 700;
  font-size: 1.1rem;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    0 6px 14px rgba(0, 0, 0, 0.3);
}
/* magnification (both neighbours lift too) */
.mac-dock-item:hover .mac-dock-tile {
  transform: translateY(-11px) scale(1.4);
}
.mac-dock-item:hover + .mac-dock-item .mac-dock-tile,
.mac-dock-item:has(+ .mac-dock-item:hover) .mac-dock-tile {
  transform: translateY(-5px) scale(1.12);
}
.mac-dock-item::after {
  content: attr(data-label);
  position: absolute;
  bottom: calc(100% + 14px);
  left: 50%;
  transform: translateX(-50%) scale(0.9);
  padding: 4px 10px;
  background: rgba(28, 28, 42, 0.7);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  color: #fff;
  font-size: 0.72rem;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease;
}
.mac-dock-item:hover::after {
  opacity: 1;
}

@media (max-width: 640px) {
  .mac-dock {
    gap: 4px;
    padding: 6px 8px;
  }
  .mac-dock-tile {
    width: 40px;
    height: 40px;
    font-size: 0.9rem;
  }
}

/* ── Spotlight ── */
.mac-spot-scrim {
  position: fixed;
  inset: 0;
  z-index: 1350;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 18vh;
  background: rgba(5, 6, 14, 0.35);
}
.mac-spot {
  width: min(600px, 92vw);
  background: rgba(30, 30, 46, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  backdrop-filter: blur(18px) saturate(1.8);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
  overflow: hidden;
}
.mac-spot-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
}
.mac-spot-ico {
  font-size: 1.4rem;
  color: rgba(255, 255, 255, 0.6);
}
.mac-spot-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 1.4rem;
  font-weight: 400;
}
.mac-spot-input::placeholder {
  color: rgba(255, 255, 255, 0.4);
}
.mac-spot-results {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 6px;
}
.mac-spot-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 12px;
  text-decoration: none;
  color: #fff;
}
.mac-spot-row.active,
.mac-spot-row:hover {
  background: rgba(122, 162, 255, 0.28);
}
.mac-spot-tile {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: #0b1030;
  font-weight: 700;
  font-size: 0.8rem;
}
.mac-spot-txt {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}
.mac-spot-txt b {
  font-weight: 600;
  font-size: 0.9rem;
}
.mac-spot-txt small {
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.72rem;
}
.mac-spot-kind {
  margin-left: auto;
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.72rem;
}

/* ── About This Mac ── */
.mac-about-scrim {
  position: fixed;
  inset: 0;
  z-index: 1350;
  display: grid;
  place-items: center;
  background: rgba(5, 6, 14, 0.4);
}
.mac-about {
  width: min(380px, 92vw);
  padding: 32px 28px;
  text-align: center;
  color: #fff;
  background: rgba(30, 30, 46, 0.66);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 22px;
  backdrop-filter: blur(18px) saturate(1.8);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(255, 255, 255, 0.25);
}
.mac-about-glyph {
  font-size: 3rem;
  color: #7aa2ff;
  text-shadow: 0 0 30px rgba(122, 162, 255, 0.6);
  margin-bottom: 0.5rem;
}
.mac-about h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}
.mac-about-ver {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.8rem;
  margin-bottom: 1.5rem;
}
.mac-about-specs {
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 1.5rem;
}
.mac-about-specs div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.85rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: 6px;
}
.mac-about-specs dt {
  color: rgba(255, 255, 255, 0.55);
}
.mac-about-specs dd {
  color: #fff;
  text-align: right;
}
.mac-about-close {
  padding: 8px 24px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(122, 162, 255, 0.85);
  color: #08122e;
  font-weight: 600;
  cursor: pointer;
}

/* transitions */
.mac-fade-enter-active,
.mac-fade-leave-active {
  transition: opacity 0.2s ease;
}
.mac-fade-enter-from,
.mac-fade-leave-to {
  opacity: 0;
}

.mac-dock,
.mac-spot,
.mac-about {
  border-radius: 28px;
  border: 1px solid #ffffff59;
  background: linear-gradient(145deg, #ffffff3d, transparent 38%, #b2d3ff24 80%, #fff3), #16378733;
  box-shadow:
    inset 0 1px 1px #fffd,
    inset 1px 0 2px #fff5,
    inset -1px -1px 1px #fffa,
    inset 0 -4px 9px #a4ceff44,
    0 10px 28px #00113550;
}
.mac-spot,
.mac-about {
  background-color: #09152f91;
}
.mac-dock-tile,
.mac-spot-tile {
  color: white;
  box-shadow:
    inset 0 2px 2px #fff9,
    inset 0 -2px 3px #0002,
    0 3px 5px #00143844;
}
.mac-dock-tile {
  position: relative;
  overflow: hidden;
  border-radius: 28%;
  width: min(11vw, 36px);
  height: min(11vw, 36px);
}
.mac-dock-tile::before {
  content: '';
  position: absolute;
  inset: 1px 1px 45%;
  border-radius: 14px 14px 50% 50%;
  background: linear-gradient(#fffa, #fff0);
}
.mac-dock-item:first-child .mac-dock-tile {
  color: #1368d3;
}
.mac-dock-item:last-child {
  border-left: 1px solid #ffffff59;
  padding-left: 8px;
}
.mac-dock-item:focus-visible {
  outline: 2px solid white;
  border-radius: 14px;
}
@media (prefers-reduced-motion: reduce), (hover: none) {
  .mac-dock .mac-dock-item:is(:hover, :has(+ .mac-dock-item:hover)),
  .mac-dock .mac-dock-item:hover + .mac-dock-item {
    transform: none;
    transition: none;
  }
}

.mac-dock {
  border-radius: 15px;
}
.mac-dock-item {
  height: 47px;
  display: flex;
  align-items: flex-start;
}
.mac-dock-item.running::before {
  content: '';
  position: absolute;
  top: 39px;
  left: calc(50% - 2px);
  width: 4px;
  height: 4px;
  background: white;
  border-radius: 50%;
}
.mac-dock-item:last-child {
  height: 39px;
  margin-bottom: 8px;
}
@media (max-width: 640px) {
  .mac-dock {
    padding: 7px 6px 0;
    gap: clamp(3px, 1.5vw, 8px);
  }
  .mac-dock-tile {
    width: min(10vw, 36px);
    height: min(10vw, 36px);
  }
}

.mac-dock-tile {
  transition: transform 0.24s cubic-bezier(0.2, 1.45, 0.35, 1);
}
.mac-dock-item:hover .mac-dock-tile {
  z-index: 1;
}
.mac-dock-item:active .mac-dock-tile {
  transform: translateY(-3px) scale(1.08);
}
.mac-dock,
.mac-spot,
.mac-about {
  transition: scale 0.36s cubic-bezier(0.2, 1.65, 0.32, 1);
}
.mac-spot,
.mac-about {
  position: relative;
}
:is(.mac-dock, .mac-spot, .mac-about)::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background:
    radial-gradient(115px 85px at var(--lit-x) var(--lit-y), #ffffff54, transparent),
    radial-gradient(130px 90px at calc(100% - var(--lit-x)) calc(100% - var(--lit-y)), #99caff2b, transparent);
  opacity: 0;
  transition: opacity 0.24s;
}
:is(.mac-dock, .mac-spot, .mac-about).lit::before {
  opacity: 1;
}
.mac-dock.pressed {
  scale: 1.035 0.94;
  transition-duration: 0.1s;
}
.mac-spot.pressed,
.mac-about.pressed {
  scale: 0.992;
  transition-duration: 0.1s;
}
@media (prefers-reduced-motion: reduce), (hover: none) {
  .mac .mac-dock-item .mac-dock-tile {
    transform: none !important;
    transition: none;
  }
}
@media (prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce) {
  .mac :is(.mac-dock, .mac-spot, .mac-about) {
    scale: none;
    transition: none;
  }
  .mac :is(.mac-dock, .mac-spot, .mac-about)::before {
    display: none;
  }
}
@media (max-width:768px), (pointer:coarse) {
  .mac .mac-dock {
    bottom:calc(12px + max(var(--covered, 0px), env(safe-area-inset-bottom, 0px), env(safe-area-max-inset-bottom, 0px)));
    max-width:calc(100vw - 16px);
  }
  .mac-dock[data-keyboard] {visibility:hidden}
  .mac-dock-item::after {display:none}
}

/* Keep the lens clipped by the panel, not by the animated scrim. */
.mac .mac-spot-scrim {
  top:var(--spot-top);
  bottom:auto;
  height:var(--spot-height);
  padding:clamp(12px,calc(var(--spot-height) * .16),170px) 12px 14px;
  background:radial-gradient(ellipse at 50% 30%,#344c8726,#05071b77);
  overflow:clip;
}
.mac .mac-spot {
  max-height:100%; min-width:0; display:flex; flex-direction:column;
  transform-origin:50% 30px;
  background:linear-gradient(125deg,#ffffff24,transparent 40%,#acc6ff13),#111935ac;
  backdrop-filter:blur(24px) saturate(175%);
  border:1px solid #ffffff57;
  box-shadow:inset 0 1px 1px #ffffffba,inset 1px 0 2px #ffffff38,inset 0 -2px 3px #c8deff47,0 22px 60px #0006;
}
.mac-spot-bar {flex:none}
.mac-spot-bar .mac-spot-input {min-width:0;caret-color:#99d4ff}
.mac-spot-bar .mac-spot-input::placeholder {color:#ffffffb0}
.mac-spot-ico,.spot-close {display:grid;place-items:center;color:#fff}
.spot-close {
  width:28px;height:28px;flex:none;border-radius:50%;cursor:pointer;
  border:1px solid #ffffff38;background:#ffffff15;box-shadow:inset 0 1px #fff3;
}
.spot-close:hover {background:#ffffff30}
.spot-close:active {scale:.91}
.mac .mac-spot-results {min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px}
.mac .mac-spot-row {border-radius:16px;transition:background .14s}
.mac .mac-spot-row.active {background:linear-gradient(105deg,#317dffad,#7792ef52);box-shadow:inset 0 1px #fff4}
.mac .mac-spot-row.active :is(small,.mac-spot-kind) {color:#ffffffe0}
@media(max-width:640px),(max-height:520px) {
  .mac .mac-spot-scrim {padding-top:clamp(10px,calc(var(--spot-height) * .07),50px)}
  .mac .mac-spot-bar {padding:13px 14px;gap:9px}
  .mac .mac-spot-input {font-size:19px}
  .mac .mac-spot-kind {display:none}
}
@media(prefers-reduced-motion:no-preference) {
  .spot-glass-enter-active {transition:opacity .46s}
  .spot-glass-enter-active .mac-spot {animation:spot-open .46s both}
  .spot-glass-enter-active .mac-spot::after {
    content:'';position:absolute;inset:0;pointer-events:none;
    background:linear-gradient(114deg,transparent 32%,#c1e1ff19 42%,#fff5 48%,transparent 60%);
    animation:spot-light .46s ease-out both;
  }
  .spot-glass-enter-active .mac-spot-results {animation:spot-rise .26s .09s both}
  .spot-glass-leave-active {transition:opacity .16s ease}
  .spot-glass-leave-active .mac-spot {transition:transform .16s ease}
  .spot-glass-leave-to {opacity:0}
  .spot-glass-leave-to .mac-spot {transform:scale(.94,.8)}
}
@keyframes spot-open {
  0% {opacity:0;transform:translateY(-10px) scale(.73,.45);border-radius:54px}
  52% {opacity:1;transform:scale(1.015,1.028)}
  78% {transform:scale(.997,.992)}
  100% {transform:none}
}
@keyframes spot-light {from{transform:translateX(-84%)}to{transform:translateX(95%)}}
@keyframes spot-rise {from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
@media(prefers-reduced-transparency:reduce){.mac .mac-spot{background:#19213a;backdrop-filter:none}}
</style>
