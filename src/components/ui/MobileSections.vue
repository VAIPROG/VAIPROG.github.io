<template>
  <GlassMenu :label="label" :items="items" :current="current" @select="navigate">
    <Menu :size="17" aria-hidden="true" />
  </GlassMenu>
</template>
<script setup lang="ts">
import { useSectionTracker } from '@/composables/useSectionTracker';
import { computed, ref } from 'vue';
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
useSectionTracker(hash => { current.value = hash }, 0.3, 160);
</script>
