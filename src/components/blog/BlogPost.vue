<template>
  <div class="blog-root">
    <DesktopShell/>
    <nav v-if="store.theme !== 'win11'" class="blog-nav">
      <a href="/" class="blog-nav-home"><BrandMark :size="20" /> VAI_PROG</a>
      <span class="blog-nav-tag">{{ t('blog.journal') }}</span>
      <span class="blog-nav-spacer"></span>
      <GlassButton as="a" href="/blog/" class="blog-nav-link blog-all">{{ t('blog.allPosts') }}</GlassButton>
      <BlogControls />
    </nav>
    <component is="fluent-progress-bar" v-if="store.theme==='win11'" class="blog-progress" :value="progress" max="100" aria-label="Reading progress"/>
    <div v-else class="blog-progress" :style="{ width: progress + '%' }"></div>

    <div class="blog-page">
      <article class="blog-wrap narrow">
        <GlassCard as="header" class="blog-post-head">
          <div class="blog-post-meta">
            <span>{{ fmtDate(active.date, active.lang) }}</span>
            <span class="dot">·</span>
            <span>{{ active.readMin }} {{ t('blog.min') }} {{ t('blog.read') }}</span>
            <span class="dot">·</span>
            <span class="accent">{{ active.author }}</span>
          </div>
          <h1>{{ active.title }}</h1>
          <p v-if="active.description" class="blog-post-lead">{{ active.description }}</p>

          <div class="blog-post-sub">
            <div class="blog-post-tags">
              <a v-for="tag in active.tags" :key="tag" class="blog-tag" :href="`/blog/?tag=${tag}`">#{{ tag }}</a>
            </div>
            <div v-if="available.length > 1" class="blog-langs" :title="'Read in another language'">
              <GlassButton
                v-for="l in available"
                :aria-pressed="l.lang === active.lang"
                :tint="l.lang===active.lang?'#146cd9':undefined"
                :key="l.lang"
                :class="['blog-lang', { active: l.lang === active.lang }]"
                @click="setLocale(l.lang, $event.currentTarget)"
              >{{ l.lang.toUpperCase() }}</GlassButton>
            </div>
          </div>
        </GlassCard>

        <div class="blog-prose" v-html="html"></div>

        <footer class="blog-post-foot">
          <GlassButton as="a" href="/blog/" class="blog-back">← {{ t('blog.allPosts') }}</GlassButton>
          <span class="blog-sign">— {{ active.author }}</span>
        </footer>
      </article>
    </div>

    <BlogFooter />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
setActivePinia(createPinia());
import DesktopShell from '../ui/DesktopShell.vue';
import {GlassButton,GlassCard} from '../macos/liquid/components';
import {usePreferencesStore} from '@/stores/preferences';
const store=usePreferencesStore();
import { marked } from 'marked';
import { useI18n } from '@/composables/useI18n';
import BlogControls from './BlogControls.vue';
import BlogFooter from './BlogFooter.vue';
import BrandMark from '../ui/BrandMark.vue';

interface PostData { title: string; description: string; tags: string[]; lang: string; date: string; author: string; readMin: number; body: string; }
const props = defineProps<{ post: PostData; translations?: PostData[] }>();
const { t, locale, setLocale } = useI18n();

const available = computed<PostData[]>(() => {
  const list = props.translations && props.translations.length ? props.translations : [props.post];
  const rank: Record<string, number> = { ru: 0, en: 1, zh: 2 };
  return [...list].sort((a, b) => (rank[a.lang] ?? 9) - (rank[b.lang] ?? 9));
});
const active = computed<PostData>(() => {
  return available.value.find((p) => p.lang === locale.value) || props.post;
});
const html = computed(() => marked.parse(active.value.body || '', { async: false }) as string);

const progress = ref(0);
function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.value = max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0;
}
function fmtDate(iso: string, lang: string) {
  const loc = lang === 'ru' ? 'ru-RU' : lang === 'zh' ? 'zh-CN' : 'en-US';
  return new Date(iso).toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric' });
}

watch(active, () => {
  onScroll();
  document.querySelectorAll('.blog-post-head[data-glass-host], .blog-post-head [data-glass-host]').forEach(el => {
    el.dispatchEvent(new Event('glass-measure'));
  });
}, {flush:'post'});
onMounted(() => { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); });
onUnmounted(() => window.removeEventListener('scroll', onScroll));
</script>
