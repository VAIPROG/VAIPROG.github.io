<template>
  <GlassCard
    as="div"
    :class="prefs.theme === 'macos26' ? 'shared-lens' : 'native-group'"
    role="group"
    surface="hybrid"
    :aria-label="label"
  >
    <button
      v-for="(item, i) in items"
      :key="item.icon"
      type="button"
      :aria-label="item.text"
      :aria-pressed="i === active"
      @click="$emit('pick', i)"
    >
      <span
        :class="prefs.theme === 'macos26' ? 'enamel' : 'tool-symbol'"
        aria-hidden="true"
        :style="{ '--hue': icons[item.icon][1] }"
      >
        <component :is="icons[item.icon][0]" :size="19" stroke-width="2.5" />
      </span>
      <span :class="prefs.theme === 'macos26' ? 'word' : 'tool-label'">{{ item.text }}</span>
    </button>
  </GlassCard>
</template>
<script setup lang="ts">
import { usePreferencesStore } from '@/stores/preferences';
const prefs = usePreferencesStore();
import { GlassCard } from './components';
import {
  LayoutGrid,
  Heart,
  Terminal,
  Radio,
  BookOpen,
  Gamepad2,
  MessagesSquare,
  Compass,
  Cat,
  Headphones,
  Wallet,
  Bitcoin,
  type LucideIcon,
} from 'lucide-vue-next';
defineProps<{ items: { text: string; icon: string }[]; active: number; label: string }>();
defineEmits<{ pick: [index: number] }>();
const icons: Record<string, [LucideIcon, string]> = {
  all: [LayoutGrid, '#55b7ff'],
  social: [Heart, '#ff5085'],
  code: [Terminal, '#16d9ad'],
  live: [Radio, '#ff634e'],
  read: [BookOpen, '#ffb941'],
  games: [Gamepad2, '#b674ff'],
  chat: [MessagesSquare, '#21c3fc'],
  other: [Compass, '#7cc742'],
  lucky: [Cat, '#ffad39'],
  mio: [Headphones, '#c068ff'],
  pay: [Wallet, '#24d1a6'],
  coin: [Bitcoin, '#ffaf3c'],
};
</script>
<style scoped>
html[data-theme='macos26'] .reach .shared-lens {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: stretch;
  gap: 3px;
  border-radius: 32px;
  background:
    radial-gradient(ellipse at var(--lit-x, 35%) 0, #ffffff24, transparent 62%),
    linear-gradient(165deg, #ffffff16, #070a265e);
  border: 1px solid #ffffff30;
  box-shadow:
    inset 0 1px 2px #ffffff5c,
    inset 0 -2px 3px #ffffff14,
    0 4px 10px #07082027;
  padding: 5px;
  transition: scale 0.28s;
  min-width: 0;
}
html[data-theme='macos26'] .reach .shared-lens button {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  gap: 0;
  min-width: 0;
  flex: 1 1 0;
  padding: 6px 0;
  min-height: 43px;
  border-radius: 24px;
  background: transparent;
  box-shadow: none;
  animation: none;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  transition:
    flex-grow 0.34s,
    background-color 0.28s,
    scale 0.24s;
}
html[data-theme='macos26'] .reach .shared-lens button[aria-pressed='true'] {
  background: linear-gradient(160deg, #5ab1ff94, #325ad993);
  box-shadow:
    inset 0 1px 2px #fff9,
    inset 0 -1px 3px #639fff8a,
    0 4px 9px #070d323b;
}
.shared-lens .enamel {
  display: grid;
  place-items: center;
  flex: none;
  width: 27px;
  height: 26px;
  border-radius: 9px;
  transform: perspective(100px) rotateX(10deg) rotateY(-12deg);
  color: white;
  background: linear-gradient(150deg, #fff8, transparent 48%, #1314433d), var(--hue);
  box-shadow:
    inset 1px 1px 2px #fffd,
    1px 2px color-mix(in srgb, var(--hue) 56%, #12122f),
    0 4px 6px #0108276b;
  transition: transform 0.37s cubic-bezier(0.2, 1.6, 0.5, 1);
}
.enamel svg {
  display: block;
  filter: drop-shadow(0 1px 1px #17215385);
}
.word {
  margin-left: 7px;
  white-space: nowrap;
}
.shared-lens button:is(:hover, :focus-visible) .enamel {
  transform: perspective(100px) translateY(-3px) rotate(-7deg) scale(1.17);
}
.shared-lens button:active .enamel {
  transform: scale(0.92);
}
.shared-lens:focus-within {
  scale: 1.012;
}
@media (hover: hover) and (min-width: 1060px) {
  html[data-theme='macos26'] .reach .channels.shared-lens button:is(:hover, :focus-visible) {
    flex-grow: 3.4;
  }
  .channels .word {
    max-width: 0;
    overflow: hidden;
    opacity: 0;
    margin-left: 0;
    transition:
      max-width 0.33s,
      opacity 0.28s,
      margin 0.3s;
  }
  .channels button:is(:hover, :focus-visible) .word {
    max-width: 85px;
    opacity: 1;
    margin-left: 6px;
  }
  .shared-lens:hover {
    scale: 1.012;
  }
}
@media (max-width: 1059px), (hover: none) {
  html[data-theme='macos26'] .reach .channels.shared-lens {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border-radius: 24px;
  }
  html[data-theme='macos26'] .reach .channels.shared-lens button {
    flex-direction: column;
    border-radius: 17px;
    gap: 6px;
    font-size: 11px;
  }
  .channels .word {
    margin: 0;
  }
  .shared-lens .enamel {
    width: 24px;
    height: 23px;
  }
}
@media (max-width: 445px) {
  .shared-lens .word {
    font-size: 11px;
  }
  .rail .word {
    margin-left: 4px;
  }
  .rail .enamel {
    width: 20px;
    height: 20px;
  }
  .rail .enamel svg {
    width: 15px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .shared-lens,
  .shared-lens button,
  .shared-lens .word,
  .shared-lens .enamel {
    transition: none !important;
    transform: none !important;
    scale: 1 !important;
  }
}
html[data-theme='macos26'] .reach .cast.shared-lens {
  width: min(92%, 320px);
}
@media (min-width: 1060px) and (hover: hover) {
  .channels .word {
    flex: none;
  }
  html[data-theme='macos26'] .reach .channels.shared-lens button:is(:hover, :focus-visible) {
    flex-grow: 3.1;
  }
}
</style>
