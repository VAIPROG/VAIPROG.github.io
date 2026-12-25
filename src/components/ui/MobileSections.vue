<template>
  <GlassMenu :label="label" :items="items" :current="current" @select="navigate">
    <Menu :size="17" aria-hidden="true" />
  </GlassMenu>
</template>
<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { Menu } from 'lucide-vue-next';
import { useI18n } from '@/composables/useI18n';
import GlassMenu from '../macos/liquid/GlassMenu.vue';
import { links } from './siteLinks';

const { t, locale } = useI18n();
const label = computed(() =>
  locale.value === 'ru' ? 'Разделы' : locale.value === 'zh' ? '导航' : 'Sections',
);
const current = ref(location.pathname.startsWith('/blog/') ? '/blog/' : location.hash || '#hero');
const items = computed(() => [
  { value: '#hero', name: locale.value === 'ru' ? 'Главная' : locale.value === 'zh' ? '首页' : 'Home' },
  ...links.map((link) => ({ value: link.href, name: t(link.key) })),
]);
function navigate(value: string) {
  current.value = value;
  location.assign(value.startsWith('#') && location.pathname !== '/' ? '/' + value : value);
}
let sections: HTMLElement[] = [];
function updateCurrent() {
  const anchor = Math.min(160, innerHeight * 0.3);
  const visible = sections.filter(section => section.getBoundingClientRect().top <= anchor);
  current.value = '#' + (visible.at(-1)?.id || 'hero');
}
onMounted(() => {
  if (location.pathname !== '/') return;
  sections = Array.from(document.querySelectorAll('.main-page > section[id]'));
  updateCurrent();
  window.addEventListener('scroll', updateCurrent, { passive: true });
});
onUnmounted(() => window.removeEventListener('scroll', updateCurrent));
</script>
