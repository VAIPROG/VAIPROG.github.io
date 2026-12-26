<template>
  <Teleport to="body">
    <dialog
      ref="box"
      class="vai-dialog"
      :aria-label="title"
      :aria-describedby="descriptionId"
      @click.self="dismiss"
      @cancel.prevent="dismiss"
    >
      <div class="dialog-bar">
        <span class="dialog-symbol" aria-hidden="true"
          ><component :is="mail ? Mail : UserRoundPen" :size="20"
        /></span>
        <span class="dialog-caption">{{
          mail ? l('Почта', 'Mail', '邮件') : l('Профиль', 'Profile', '个人资料')
        }}</span>
        <button
          type="button"
          class="dialog-close"
          :aria-label="l('Закрыть', 'Close', '关闭')"
          @click="dismiss"
        >
          <X :size="16" />
        </button>
      </div>
      <div class="pane">
        <h2>{{ title }}</h2>
        <p :id="descriptionId">{{ description }}</p>
        <slot />
        <div class="choices"><slot name="buttons" :close="dismiss" /></div>
      </div>
    </dialog>
  </Teleport>
</template>
<script setup lang="ts">
import { ref, useId } from 'vue';
import { Mail, UserRoundPen, X } from 'lucide-vue-next';
import { usePreferencesStore } from '@/stores/preferences';
import '@/styles/dialog-themes.css';
const prefs = usePreferencesStore();
const l = (ru: string, en: string, zh: string) =>
  prefs.locale === 'ru' ? ru : prefs.locale === 'zh' ? zh : en;
const descriptionId = useId();
defineProps<{ title: string; description: string; mail?: boolean }>();
const box = ref<HTMLDialogElement>();
function open() {
  const el = box.value;
  if (!el || el.open) return;
  el.showModal();
  el.querySelector<HTMLElement>('input, [role=combobox], .choices button')?.focus({ preventScroll: true });
}
async function dismiss() {
  const el = box.value;
  if (!el?.open || el.dataset.closing) return;
  el.dataset.closing = '1';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await el
      .animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          {
            opacity: 0,
            transform:
              getComputedStyle(el).getPropertyValue('--dismiss').trim() || 'translateY(8px) scale(.96)',
          },
        ],
        { duration: 130 },
      )
      .finished.catch(() => {});
  }
  delete el.dataset.closing;
  el.close();
}
defineExpose({ open, dismiss });
</script>
<style>
dialog.vai-dialog {
  box-sizing: border-box;
  margin: auto;
  width: min(390px, calc(100vw - 28px));
  max-height: 90dvh;
  border: 1px solid var(--border, #9996);
  background: var(--bg-card, #202138);
  color: var(--text);
  box-shadow: 0 28px 100px #04081a66;
  border-radius: 20px;
  padding: 0;
  font: 15px/1.45 var(--font-body);
}
dialog.vai-dialog::backdrop {
  background: #050a225e;
  backdrop-filter: blur(4px);
}
html[data-theme='macos26'] dialog.vai-dialog {
  background: linear-gradient(145deg, #434c70d9, #101632eb);
  backdrop-filter: blur(28px) saturate(180%);
  color: #fff;
  border-radius: 32px;
  border-color: #ffffff52;
  box-shadow:
    inset 0 1px 2px #fff7,
    inset 0 -1px 4px #8dabff55,
    0 30px 90px #040719aa;
}
.vai-dialog .pane {
  padding: 26px 15px 15px;
  text-align: center;
}
.vai-dialog h2 {
  font: 700 21px/1.2 var(--font-body);
  margin: 0 6px 10px;
  text-transform: none;
  letter-spacing: -0.025em;
}
.vai-dialog p {
  margin: 0 10px 18px;
  opacity: 0.86;
  overflow-wrap: anywhere;
}
.vai-dialog :is(input, .address) {
  box-sizing: border-box;
  width: 100%;
  display: block;
  background: #8882;
  box-shadow: inset 0 1px 4px #0002;
  border: 1px solid #9996;
  border-radius: 14px;
  color: inherit;
  font: inherit;
  font-size: 16px;
  padding: 11px;
  overflow-wrap: anywhere;
  user-select: text;
}
.vai-dialog .choices {
  display: flex;
  gap: 9px;
  margin-top: 19px;
}
.vai-dialog .choices:has(> :nth-child(3)) {
  flex-direction: column;
}
.vai-dialog .choices > * {
  box-sizing: border-box;
  min-width: 0;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  text-decoration: none;
  font: 600 15px var(--font-body);
  padding: 10px 5px;
  min-height: 44px;
  color: inherit;
  background: #9993;
  border: 1px solid #ffffff35;
  border-radius: 24px;
  box-shadow: inset 0 1px 2px #ffffff49;
}
.vai-dialog .choices > .confirm {
  background: #1377eb;
  color: white;
}
.vai-dialog .choices > *:active {
  scale: 0.965;
}
.vai-dialog :focus-visible {
  outline: 2px solid #73bbff;
  outline-offset: 2px;
}
@media (prefers-reduced-motion: no-preference) {
  .vai-dialog[open] {
    animation: vai-rise 0.32s cubic-bezier(0.22, 1.42, 0.45, 1);
  }
  @keyframes vai-rise {
    from {
      transform: translateY(22px) scale(0.9);
      opacity: 0;
    }
  }
}
</style>
