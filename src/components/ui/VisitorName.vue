<template>
  <button
    class="visitor-edit"
    type="button"
    aria-haspopup="dialog"
    :aria-label="l('Изменить имя', 'Edit name', '更改名字')"
    @click="edit"
  >
    <UserRoundPen :size="16" /><span>{{
      store.userName
        ? l('Привет, ' + store.userName + '!', 'Hi, ' + store.userName + '!', store.userName + '，你好！')
        : l('Как тебя зовут?', 'Your name?', '怎么称呼你？')
    }}</span>
  </button>
  <GlassDialog
    ref="dialog"
    :title="l('Как тебя называть?', 'What should I call you?', '怎么称呼你？')"
    :description="
      l(
        'Имя сохранится в этом браузере. Чтобы убрать его, оставь поле пустым.',
        'Saved in this browser. Leave blank to remove your name.',
        '名字保存在此浏览器中。留空即可删除。',
      )
    "
  >
    <input
      v-model="draft"
      :aria-label="l('Имя', 'Name', '名字')"
      maxlength="40"
      autofocus
      autocomplete="nickname"
      @keydown.enter.prevent="save"
    />
    <template #buttons="{ close }">
      <button @click="close">{{ l('Отмена', 'Cancel', '取消') }}</button>
      <button class="confirm" @click="save">{{ l('Сохранить', 'Save', '保存') }}</button>
    </template>
  </GlassDialog>
</template>
<script setup lang="ts">
import { ref, nextTick } from 'vue';
import { UserRoundPen } from 'lucide-vue-next';
import GlassDialog from '../macos/liquid/GlassDialog.vue';
import { usePreferencesStore } from '@/stores/preferences';
const store = usePreferencesStore();
const l = (a: string, b: string, c: string) => (store.locale === 'ru' ? a : store.locale === 'zh' ? c : b);
const draft = ref(''),
  dialog = ref<InstanceType<typeof GlassDialog>>();
async function edit() {
  draft.value = store.userName;
  await nextTick();
  dialog.value?.open();
}
function save() {
  store.setName(draft.value.trim());
  dialog.value?.dismiss();
}
</script>
<style scoped>
button.visitor-edit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  color: inherit;
  max-width: 100%;
  background: color-mix(in srgb, currentColor 6%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 21%, transparent);
  font: 600 14px/1.3 var(--font-body);
  border-radius: 24px;
  padding: 9px 14px;
  cursor: pointer;
}
.visitor-edit span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.visitor-edit svg {
  flex: none;
}
.hero .visitor-edit {
  margin-bottom: 14px;
}
.letter .visitor-edit {
  margin-bottom: 16px;
}
.visitor-edit:hover {
  background: color-mix(in srgb, currentColor 13%, transparent);
}
</style>
