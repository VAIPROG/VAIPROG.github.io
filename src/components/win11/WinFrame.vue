<template>
  <div class="win-frame" :class="{ expanded, narrow }" @keydown.esc="dismiss">
    <header class="titlebar">
      <a :href="back" :aria-label="backLabel" :title="backLabel" class="tool back"
        ><ArrowLeft :size="16"
      /></a>
      <button
        ref="toggle"
        class="tool"
        :aria-expanded="expanded"
        aria-controls="win-pane"
        :aria-label="menuLabel"
        @click="expanded = !expanded"
      >
        <Menu :size="17" />
      </button>
      <a href="/#hero" class="brand" @click="brandClick"><BrandMark :size="18" />VAI-PROG</a>
      <GlassSearch v-model="query" :placeholder="placeholder" :tags="[]" :items="matches" />
      <BlogControls />
    </header>
    <div v-if="expanded && narrow" class="scrim" @click="dismiss" />
    <nav id="win-pane" :aria-label="menuLabel" @keydown="step">
      <a
        v-for="link in items"
        :key="link.href"
        :href="link.href"
        :title="link.label"
        :aria-label="link.label"
        :aria-current="current === link.href ? 'location' : undefined"
        @click="follow(link.href)"
      >
        <component :is="link.icon" :size="16" :stroke-width="1.6" /><span>{{ link.label }}</span>
      </a>
    </nav>
  </div>
</template>
<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, type Component } from 'vue';
import { ArrowLeft, Menu, House, UserRound } from 'lucide-vue-next';
import { useI18n } from '@/composables/useI18n';
import GlassSearch from '../ui/GlassSearch.vue';
import BrandMark from '../ui/BrandMark.vue';
import BlogControls from '../blog/BlogControls.vue';
const props = defineProps<{ links: { key: string; href: string; icon: Component }[] }>();
const emit = defineEmits(['logo']);
const { locale, t } = useI18n();
const local = (ru: string, en: string, zh: string) =>
  locale.value === 'ru' ? ru : locale.value === 'zh' ? zh : en;
const menuLabel = computed(() => local('Навигация', 'Navigation', '导航'));
const placeholder = computed(() => local('Поиск по разделам', 'Search sections', '搜索栏目'));
const path = location.pathname;
const home = path === '/';
const article = path.startsWith('/blog/') && path !== '/blog/';
const back = article ? '/blog/' : home ? '#hero' : '/#hero';
const homeLabel = computed(() => local('Главная', 'Home', '首页'));
const backLabel = computed(() => (article ? t('blog.allPosts') : homeLabel.value));
const query = ref('');
const items = computed(() => [
  { href: home ? '#hero' : '/#hero', label: homeLabel.value, icon: House },
  ...props.links.map((l) => ({
    href: !home && l.href.startsWith('#') ? '/' + l.href : l.href,
    label: t(l.key),
    icon: l.key === 'nav.about' ? UserRound : l.icon,
  })),
]);
const matches = computed(() =>
  items.value.filter((l) => l.label.toLowerCase().includes(query.value.trim().toLowerCase())),
);
const current = ref(home ? '#hero' : path.startsWith('/blog/') ? '/blog/' : '');
const breakpoint = matchMedia('(max-width:1007px)');
const narrow = ref(breakpoint.matches);
const expanded = ref(!narrow.value);
const toggle = ref<HTMLButtonElement>();
function resize() {
  narrow.value = breakpoint.matches;
  expanded.value = !narrow.value;
}
function dismiss() {
  if (narrow.value && expanded.value) {
    expanded.value = false;
    toggle.value?.focus();
  }
}
function follow(href: string) {
  current.value = href;
  dismiss();
}
function brandClick(e: MouseEvent) {
  if (home) {
    e.preventDefault();
    emit('logo');
  }
  dismiss();
}
function step(e: KeyboardEvent) {
  const list = Array.from((e.currentTarget as HTMLElement).querySelectorAll('a'));
  const i = list.indexOf(e.target as HTMLAnchorElement);
  const pos: Record<string, number> = {
    ArrowDown: (i + 1) % list.length,
    ArrowUp: (i + list.length - 1) % list.length,
    Home: 0,
    End: list.length - 1,
  };
  if (Object.hasOwn(pos, e.key)) {
    e.preventDefault();
    list[pos[e.key]].focus();
  }
}
let sections: HTMLElement[] = [];
function track() {
  const active = sections.filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.32).pop();
  if (active) current.value = '#' + active.id;
}
onMounted(() => {
  breakpoint.addEventListener('change', resize);
  if (home) {
    sections = Array.from(document.querySelectorAll('.main-page > section[id]'));
    track();
    window.addEventListener('scroll', track, { passive: true });
  }
});
onUnmounted(() => {
  breakpoint.removeEventListener('change', resize);
  window.removeEventListener('scroll', track);
});
</script>
<style scoped>
.win-frame {
  font: 400 14px/20px var(--font-body);
  color: white;
  position: relative;
  z-index: 500;
}
.titlebar,
nav {
  position: fixed;
  left: 0;
  background: #1c2029ed;
  backdrop-filter: blur(36px);
}
.titlebar {
  top: 0;
  right: 0;
  height: 48px;
  display: flex;
  align-items: center;
  padding: 0 12px 0 4px;
  z-index: 3;
}
.tool,
.brand,
nav a {
  display: flex;
  align-items: center;
  color: inherit;
  text-decoration: none;
  background: none;
  border: none;
  border-radius: 4px;
}
.tool {
  width: 40px;
  height: 36px;
  justify-content: center;
  cursor: pointer;
}
.brand {
  margin-left: 12px;
  gap: 10px;
  font-size: 13px;
}
.titlebar :deep(.search-space) {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  margin: 0;
  width: min(38vw, 440px);
}
.titlebar :deep(.blog-controls) {
  margin-left: auto;
}
nav {
  top: 48px;
  bottom: 48px;
  width: 48px;
  padding: 4px;
  overflow: auto;
  scrollbar-width: thin;
  transition: width 0.16s cubic-bezier(0.1, 0.9, 0.2, 1);
  z-index: 2;
}
.expanded nav {
  width: var(--open-pane);
}
nav a {
  height: 36px;
  margin-bottom: 4px;
  position: relative;
  white-space: nowrap;
  overflow: hidden;
  gap: 12px;
}
nav svg {
  margin-left: 12px;
  flex: none;
}
nav a:last-child {
  margin-top: 10px;
}
.tool:hover,
nav a:hover,
nav a[aria-current] {
  background: #ffffff0f;
}
nav a[aria-current]:hover {
  background: #ffffff16;
}
.tool:active,
nav a:active {
  background: #ffffff09;
  color: #ffffffbf;
}
nav a[aria-current]::before {
  content: '';
  position: absolute;
  width: 3px;
  height: 16px;
  left: 0;
  top: 10px;
  border-radius: 3px;
  background: #60cdff;
}
.scrim {
  position: fixed;
  inset: 48px 0;
  background: #0005;
}
.narrow.expanded nav {
  box-shadow: 0 8px 26px #0005;
  background: #292a2efc;
}
@media (max-width: 700px) {
  .brand {
    display: none;
  }
  .titlebar :deep(.search-space) {
    width: auto;
    left: 92px;
    right: 108px;
    transform: none;
  }
}
@media (max-width: 640px) {
  .win-frame:not(.expanded) nav {
    display: none;
  }
  nav {
    bottom: 48px;
  }
  .titlebar {
    padding-right: 6px;
  }
}
@media (max-width: 440px) {
  .back {
    display: none;
  }
  .titlebar :deep(.search-space) {
    left: 48px;
    right: 100px;
  }
}
@media (prefers-reduced-motion: reduce) {
  nav {
    transition: none;
  }
}
</style>
