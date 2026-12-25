<template>
  <Teleport to="body">
    <div v-if="isWin11" class="w11">
      <!-- Start menu -->
      <Transition name="w11-start">
        <div v-if="startOpen" class="w11-start-scrim" @click.self="startOpen = false">
          <div class="w11-start" role="dialog" :aria-label="labels.start" @keydown.esc="startOpen = false">
            <header>
              <label
                ><Search :size="17" color="#29c7ff" /><input
                  ref="search"
                  v-model="query"
                  :placeholder="labels.search"
                  :aria-label="labels.search"
                  @keydown.enter="launch(matches[0])"
              /></label>
              <button :title="labels.contact" @click="launch('#contact')"><Smartphone :size="16" /></button>
            </header>
            <div class="contents" ref="contents">
              <template v-if="!query.trim()">
                <h3>
                  {{ labels.pinned
                  }}<button @click="expanded = !expanded">
                    {{ expanded ? labels.less : labels.more }}
                    <ChevronUp :size="13" :style="{ transform: expanded ? '' : 'rotate(180deg)' }" />
                  </button>
                </h3>
                <div class="pins">
                  <button
                    v-for="app in apps.slice(0, expanded ? 18 : 8)"
                    :key="app.url"
                    @click="launch(app.url)"
                  >
                    <AppIcon :app="app" /><span>{{ app.name }}</span>
                  </button>
                </div>
                <h3>
                  {{ labels.recent
                  }}<button @click="recentAll = !recentAll">
                    {{ recentAll ? labels.less : labels.more }} <ChevronRight :size="14" />
                  </button>
                </h3>
                <div class="recent">
                  <button
                    v-for="app in recent.slice(0, recentAll ? 12 : 6)"
                    :key="app.url"
                    @click="launch(app.url)"
                  >
                    <AppIcon :app="app" /><span
                      >{{ app.name }}<small>{{ app.hint }}</small></span
                    >
                  </button>
                </div>
              </template>
              <h3 id="app-list">
                {{ labels.all
                }}<button @click="grid = !grid">
                  {{ grid ? labels.grid : labels.list }} <ChevronDown :size="13" />
                </button>
              </h3>
              <div :class="{ pins: grid }">
                <template v-for="(app, i) in matches" :key="app.url">
                  <p v-if="!grid && app.name[0] !== matches[i - 1]?.name[0]">{{ app.name[0] }}</p>
                  <button @click="launch(app.url)">
                    <AppIcon :app="app" /><span>{{ app.name }}</span>
                  </button>
                </template>
              </div>
              <p v-if="!matches.length">{{ labels.empty }}</p>
            </div>
            <footer>
              <button @click="launch('#about')"><img src="/avatars/VAI_PROG.png" alt="" />VAI_PROG</button>
              <button :title="labels.blog" @click="launch('/blog/')"><FileText /></button>
              <button :title="labels.projects" @click="launch('#projects')"><Folder /></button>
              <button :title="labels.contact" @click="launch('#contact')"><Mail /></button>
              <button title="Power" @click="doBsod"><Power /></button>
            </footer>
          </div>
        </div>
      </Transition>
      <div class="w11-taskbar">
        <div class="w11-tb-center">
          <button
            class="w11-tb-btn w11-start-btn"
            :class="{ active: startOpen }"
            :title="labels.start"
            @click="startOpen = !startOpen"
          >
            <WinLogo />
          </button>
          <button class="w11-tb-btn" :title="labels.search" @click="openSearch">
            <Search :size="25" color="#eee" />
          </button>
          <button class="w11-tb-btn" :title="labels.projects" @click="launch('#projects')">
            <i class="tasks" />
          </button>
          <button class="w11-tb-btn" :title="labels.blog" @click="launch('/blog/')">
            <i class="edge" />
          </button>
        </div>
        <div class="w11-tb-tray">
          <div class="status">
            <ChevronUp /><Volume2 />{{ store.locale === 'ru' ? 'РУС' : store.locale === 'zh' ? '中' : 'ENG'
            }}<Wifi /><Volume2 /><BatteryCharging />
          </div>
          <span class="w11-clock"
            ><span>{{ clock }}</span
            ><span>{{ dateStr }}</span></span
          >
        </div>
      </div>
      <!-- BSOD -->
      <Transition name="w11-fade">
        <div v-if="bsodOn" class="w11-bsod" @click="bsodOn = false">
          <div class="w11-bsod-inner">
            <div class="w11-sad">:(</div>
            <p class="w11-bsod-main">
              Your PC ran into a problem and needs to restart. We're just collecting some error info, and then
              we'll restart for you.
            </p>
            <div class="w11-bsod-progress">
              <div class="w11-spinner">
                <i
                  v-for="d in 8"
                  :key="d"
                  :style="{
                    transform: `rotate(${(d - 1) * 45}deg) translateY(-15px)`,
                    opacity: 0.2 + (d / 8) * 0.8,
                  }"
                ></i>
              </div>
              <p class="w11-bsod-pct">{{ bsodPct }}% complete</p>
            </div>
            <div class="w11-bsod-more">
              <div class="w11-qr" aria-hidden="true"></div>
              <div class="w11-bsod-info">
                <p>For more information about this issue and possible fixes, visit vai-rice.space</p>
                <p>If you call a support person, give them this info:</p>
                <p class="w11-stop">Stop code: NYA_CATGIRL_EXCEPTION</p>
                <p class="w11-dismiss">(click anywhere to recover)</p>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import {
  Search,
  ChevronUp,
  ChevronRight,
  ChevronDown,
  BatteryCharging,
  Wifi,
  Volume2,
  Smartphone,
  FileText,
  Folder,
  Mail,
  Power,
  Users,
  Trophy,
  Globe,
  Code2,
  BookOpen,
  Heart,
  FlaskConical,
  Briefcase,
  User,
  Pencil,
  Terminal,
  Layers,
} from 'lucide-vue-next';
import { projects } from '@/data/projects';
import { computed, h, watch, nextTick, ref, onMounted, onUnmounted } from 'vue';
import { usePreferencesStore } from '@/stores/preferences';
import WinLogo from './WinLogo.vue';

const store = usePreferencesStore();
const isWin11 = computed(() => store.theme === 'win11');
watch(isWin11, active => { if (active) void import('./fluent'); }, { immediate: true });

const startOpen = ref(false);
const bsodOn = ref(false);
const bsodPct = ref(0);
const clock = ref('--:--');
const dateStr = ref('');

const search = ref<HTMLInputElement>();
const contents = ref<HTMLElement>();
const query = ref('');
const expanded = ref(true);
const recentAll = ref(false);
const grid = ref(false);
const labels = computed(() => {
  const l = (ru: string, en: string, zh: string) =>
    store.locale === 'ru' ? ru : store.locale === 'zh' ? zh : en;
  return {
    start: l('Пуск', 'Start', '开始'),
    search: l(
      'Поиск приложений, параметров и документов',
      'Search apps, settings and documents',
      '搜索应用、设置和文档',
    ),
    pinned: l('Закрепленные', 'Pinned', '已固定'),
    recent: l('Недавнее', 'Recent', '最近'),
    less: l('Меньше', 'Less', '收起'),
    more: l('Показать все', 'Show all', '显示全部'),
    all: l('Все', 'All', '全部'),
    list: l('Вид: Список', 'View: List', '列表'),
    grid: l('Вид: Сетка', 'View: Grid', '网格'),
    empty: l('Ничего не найдено', 'No results', '无结果'),
    projects: l('Проекты', 'Projects', '项目'),
    blog: l('Блог', 'Blog', '博客'),
    contact: l('Контакты', 'Contact', '联系'),
    sections: l(
      'Обо мне|Друзья|Сообщества|Навыки|Достижения|Лаборатория|Вдохновение|Работа|Редактор',
      'About|Friends|Communities|Skills|Achievements|Labs|Inspiration|Work|Editor',
      '关于|好友|社区|技能|成就|实验室|灵感|工作|编辑器',
    ).split('|'),
  };
});
const icons = [
  Folder,
  BookOpen,
  Mail,
  User,
  Users,
  Globe,
  Code2,
  Trophy,
  FlaskConical,
  Heart,
  Briefcase,
  Pencil,
  Terminal,
  Layers,
];
const colors = ['#ffa91c', '#8051ed', '#008adc', '#00ada0', '#de4891', '#1286ec', '#25a2c9', '#ff8c00'];
const apps = computed(() => {
  const l = labels.value;
  const paths = [
    '#projects',
    '/blog/',
    '#contact',
    '#about',
    '#friends',
    '#communities',
    '#skills',
    '#achievements',
    '#labs',
    '#inspirations',
    '#hiring',
    '/editor/',
  ];
  return [
    ...[l.projects, l.blog, l.contact, ...l.sections].map((name, i) => ({
      name,
      url: paths[i],
      hint: 'VAI_PROG',
      icon: icons[i],
      color: colors[i % 8],
    })),
    ...projects.map((p, i) => ({
      name: p.name,
      url: p.url || p.github!,
      hint: p.stack?.join(' · ') || 'GitHub',
      icon: icons[12 + (i % 2)],
      color: p.accent || '#0078d4',
    })),
  ];
});
type App = (typeof apps.value)[number];
const AppIcon = ({ app }: { app: App }) =>
  h(
    'i',
    {
      class: 'app-icon',
      style: { background: 'linear-gradient(145deg,#ffffff66,transparent 55%,#0003),' + app.color },
    },
    [h(app.icon, { size: 21 })],
  );
const matches = computed(() =>
  apps.value
    .filter((a) => (a.name + ' ' + a.hint).toLowerCase().includes(query.value.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, store.locale)),
);
const history = ref<string[]>([]);
const recent = computed(() =>
  Array.from(new Set([...history.value, ...apps.value.slice(12).map((a) => a.url)])).map((url) =>
    apps.value.find((a) => a.url === url)!,
  ),
);
watch(startOpen, (open) => {
  if (open) query.value = '';
});
watch(query, () => contents.value?.scrollTo(0, 0));
async function openSearch() {
  startOpen.value = true;
  await nextTick();
  search.value?.focus();
}
function launch(target?: string | App) {
  if (!target) return;
  const url = typeof target === 'string' ? target : target.url;
  history.value = [url, ...history.value.filter((u) => u !== url)].slice(0, 12);
  startOpen.value = false;
  go(url);
}
let timers: number[] = [];
function go(url: string) {
  if (url.startsWith('#')) {
    const section = document.querySelector(url);
    if (section) section.scrollIntoView({ behavior: 'smooth' });
    else location.assign('/' + url);
  } else if (url.startsWith('/')) {
    location.assign(url);
  } else {
    window.open(url, '_blank', 'noopener');
  }
}

function tick() {
  const n = new Date();
  const p = (v: number) => String(v).padStart(2, '0');
  clock.value = `${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())}`;
  dateStr.value = `${p(n.getDate())}.${p(n.getMonth() + 1)}.${n.getFullYear()}`;
}

function doBsod() {
  startOpen.value = false;
  bsodOn.value = true;
  bsodPct.value = 0;
  store.findEasterEgg('bsod');
  const iv = window.setInterval(() => {
    bsodPct.value += Math.max(1, Math.round((100 - bsodPct.value) * 0.08));
    if (bsodPct.value >= 100) {
      bsodPct.value = 100;
      clearInterval(iv);
      // stays at 100% until the user clicks to "recover" (overlay has @click)
    }
  }, 260);
  timers.push(iv);
}

function onKey(e: KeyboardEvent) {
  if (!isWin11.value) return;
  const el = e.target as HTMLElement | null;
  if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
  if (e.key === 'Meta' || e.key === 'OS') {
    e.preventDefault();
    startOpen.value = !startOpen.value;
  } else if (e.key === 'Escape') startOpen.value = false;
}

let clockIv = 0;
onMounted(() => {
  tick();
  clockIv = window.setInterval(tick, 1000);
  window.addEventListener('keydown', onKey);
});
onUnmounted(() => {
  clearInterval(clockIv);
  timers.forEach(clearTimeout);
  window.removeEventListener('keydown', onKey);
});
</script>

<style scoped>
.w11 {
  font-family: 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif;
}

/* ── taskbar ── */
.w11-taskbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  height: 48px;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(47, 51, 101, 0.88);
  backdrop-filter: blur(15px) saturate(1.6);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.w11-tb-center {
  display: flex;
  align-items: center;
  gap: 4px;
}
.w11-tb-tray {
  position: absolute;
  right: 6px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #fff;
}
.w11-tb-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 6px;
  background: transparent;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.12s ease;
}
.w11-tb-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}
.w11-start-btn.active {
  background: rgba(255, 255, 255, 0.1);
}

.status {
  display: flex;
  align-items: center;
  gap: 13px;
  font-size: 12px;
}
.status svg,
footer svg {
  width: 17px;
  height: 17px;
}
.status svg:last-child {
  color: #aeffbb;
  width: 22px;
}
.tasks {
  width: 19px;
  height: 16px;
  background: linear-gradient(#fff, #ddd);
  border-radius: 2px;
  position: relative;
  transform: translate(3px, -3px);
}
.tasks:after {
  content: '';
  position: absolute;
  inset: 6px 6px -6px -6px;
  background: linear-gradient(#888, #444);
  border-radius: 2px;
}
.edge {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background:
    radial-gradient(ellipse at 62% 49%, #343865 22%, transparent 25%),
    conic-gradient(from 95deg, #22c7b7, #0055b9, #0572d5, #13bbd4, #76e04f, #22c7b7);
  position: relative;
}
.edge:after {
  content: '';
  position: absolute;
  inset: 6px 0 2px 5px;
  border-bottom: 6px solid #0655a7;
  border-radius: 50%;
  transform: rotate(18deg);
}
.w11-clock {
  display: grid;
  text-align: right;
  font-size: 12px;
  line-height: 16px;
  margin-right: 13px;
  font-variant-numeric: tabular-nums;
}
.w11-start-scrim {
  position: fixed;
  inset: 0 0 48px;
  z-index: 1250;
}
.w11-start {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  width: min(clamp(642px, 58vw, 834px), 97vw);
  height: min(clamp(726px, 91vh, 866px), 100% - 18px);
  display: grid;
  grid-template-rows: 64px 1fr 64px;
  overflow: hidden;
  border-radius: 9px;
  color: white;
  background: linear-gradient(120deg, #373a69f2, #40446beb);
  backdrop-filter: blur(18px);
  border: 1px solid #ffffff18;
  box-shadow: 0 15px 54px #0007;
  font-size: 12px;
}
.w11-start button,
.w11-start input {
  font: inherit;
  color: inherit;
  border: none;
  background: none;
  min-width: 0;
}
.w11-start button {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  cursor: pointer;
  border-radius: 5px;
  text-align: left;
}
.w11-start button:hover {
  background: #ffffff14;
}
header,
footer,
label,
h3 {
  display: flex;
  align-items: center;
}
header,
footer {
  background: #11153938;
  padding: 0 4%;
  gap: 4px;
}
label {
  flex: 1;
  gap: 12px;
  border-radius: 20px;
  height: 32px;
  background: #232437;
  padding: 0 15px;
  border: 1px solid #ffffff30;
}
input {
  flex: 1;
  outline: none;
}
label:focus-within {
  border-color: #6bdafa;
}
input::placeholder {
  color: #bbbcc7;
}
.contents {
  overflow: auto;
  padding: 0 6%;
  scrollbar-color: #ffffff55 #18183277;
  scrollbar-width: thin;
}
h3 {
  justify-content: space-between;
  margin: 26px 1% 15px;
  font-size: 13px;
  font-weight: 600;
}
h3 button {
  font-weight: 400 !important;
}
.pins,
.recent {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
}
.pins button {
  flex-direction: column;
  height: 84px;
  text-align: center;
  gap: 5px;
}
.pins span {
  line-height: 15px;
  overflow: hidden;
  overflow-wrap: anywhere;
}
:deep(.app-icon) {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  flex: none;
  box-shadow:
    inset 0 1px 1px #fff6,
    0 2px 4px #0002;
}
.recent {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  row-gap: 8px;
}
.recent span,
small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}
small {
  font-size: 11px;
  color: #dddff7;
  margin-top: 3px;
}
footer {
  padding: 0 6%;
  border-top: 1px solid #ffffff09;
}
footer button:first-child {
  margin-right: auto;
}
footer img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}
@media (max-width: 740px) {
  .pins {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
  .recent {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .status {
    display: none;
  }
}
@media (max-width: 480px) {
  .pins {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .contents,
  footer {
    padding: 0 2%;
  }
  .w11-taskbar {
    justify-content: start;
    padding-left: 8px;
  }
  .w11-clock {
    margin: 0;
  }
}
/* ── BSOD ── */
.w11-bsod {
  position: fixed;
  inset: 0;
  z-index: 1400;
  background: #0078d4;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-family: 'Segoe UI Variable', 'Segoe UI', system-ui, sans-serif;
}
.w11-bsod-inner {
  max-width: 720px;
  padding: 6vw;
}
.w11-sad {
  font-size: clamp(4rem, 12vw, 7rem);
  font-weight: 300;
  margin-bottom: 1.5rem;
}
.w11-bsod-main {
  font-size: clamp(1.1rem, 2.4vw, 1.5rem);
  font-weight: 400;
  line-height: 1.4;
  margin-bottom: 1.5rem;
}
.w11-bsod-progress {
  display: flex;
  align-items: center;
  gap: 1.1rem;
  margin-bottom: 2rem;
}
.w11-bsod-pct {
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 300;
}
.w11-spinner {
  position: relative;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  animation: w11spin 1.3s steps(8) infinite;
}
.w11-spinner i {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  margin: -2.5px;
  border-radius: 50%;
  background: #fff;
  transform-origin: center;
}
@keyframes w11spin {
  to {
    transform: rotate(360deg);
  }
}
.w11-bsod-more {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
}
.w11-qr {
  width: 90px;
  height: 90px;
  flex-shrink: 0;
  background:
    conic-gradient(#000 90deg, #fff 90deg 180deg, #000 180deg 270deg, #fff 270deg) 0 0 / 18px 18px,
    #fff;
  border: 4px solid #fff;
}
.w11-bsod-info p {
  font-size: 0.8rem;
  line-height: 1.5;
  opacity: 0.92;
  margin-bottom: 0.3rem;
}
.w11-stop {
  font-family: 'Cascadia Code', monospace;
  opacity: 1 !important;
}
.w11-dismiss {
  opacity: 0.7 !important;
  margin-top: 0.6rem;
}

/* transitions */
.w11-start-enter-active,
.w11-start-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1);
}
.w11-start-enter-from,
.w11-start-leave-to {
  opacity: 0;
}
.w11-start-enter-from .w11-start,
.w11-start-leave-to .w11-start {
  transform: translate(-50%, 16px);
  opacity: 0;
}
.w11-fade-enter-active,
.w11-fade-leave-active {
  transition: opacity 0.2s ease;
}
.w11-fade-enter-from,
.w11-fade-leave-to {
  opacity: 0;
}
</style>
