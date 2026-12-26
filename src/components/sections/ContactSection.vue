<template>
  <section id="contact" class="reach mailroom" aria-labelledby="reach-heading">
    <div class="reach-wrap">
      <header class="reach-top">
        <h2 id="reach-heading">{{ t('contact.title') }}</h2>
        <component
          :is="glassLink"
          as="a"
          class="jump"
          @pointerenter="prepareSweep"
          @focus="prepareSweep"
          @click="sectionSweep"
          href="#donate"
          ><Heart :size="16" />{{ t('nav.donate') }}<ArrowDown :size="15"
        /></component>
      </header>
      <div class="reach-grid">
        <article class="sheet receiver">
          <div class="title-strip"><Laptop :size="16" /> VAI.OS <span>01</span></div>
          <div class="desk" :data-channel="channel">
            <div class="drive">
              <b>VAI<span>.</span>OS</b>
              <small>@VAIPROG</small>
              <strong aria-live="polite" aria-atomic="true">{{ groups[channel].title }}</strong>
              <div class="blocks" aria-hidden="true">
                <i v-for="n in groups.length" :key="n" :class="{ lit: n === channel + 1 }"></i>
              </div>
              <GlassActionButton
                v-if="prefs.theme === 'macos26'"
                class="next-dir"
                :aria-label="l('Следующая папка', 'Next folder', '下一个文件夹')"
                @advance="channel = (channel + 1) % groups.length"
              />
              <component
                v-else
                :is="control"
                class="next-dir"
                @click="channel = (channel + 1) % groups.length"
                :aria-label="l('Следующая папка', 'Next folder', '下一个文件夹')"
                ><FolderOpen :size="17" /> <ArrowRight :size="16"
              /></component>
            </div>
            <img
              :src="'/studio/' + groups[channel].model + '.webp'"
              width="936"
              height="624"
              alt=""
              loading="lazy"
            />
          </div>
          <div class="letter">
            <VisitorName />
            <div class="mail-actions">
              <GlassButton class="ink-btn" tint="#3366ef" aria-haspopup="dialog" @click="mailDialog?.open()">
                <Mail :size="18" /> {{ l('Написать', 'Write email', '写邮件') }}
              </GlassButton>
            </div>
          </div>
        </article>
        <article class="sheet directory">
          <div class="title-strip"><AtSign :size="16" /> {{ t('contact.socials') }} <span>02</span></div>
          <div class="finder">
            <label
              ><Search :size="18" /><input
                type="search"
                v-model="query"
                :aria-label="placeholder"
                :placeholder="placeholder"
              /><small aria-live="polite">{{ filtered.length }} / {{ socials.length }}</small></label
            >
            <GlassButtonGroup
              class="channels"
              :items="groups.map((g, i) => ({ text: g.title, icon: groupIcons[i] }))"
              :active="channel"
              :label="t('contact.socials')"
              @pick="channel = $event"
            />
          </div>
          <div class="networks" :key="channel + query">
            <p v-if="!filtered.length">{{ l('Ничего не найдено', 'No matches', '没有结果') }}</p>
            <a
              v-for="s in filtered"
              :key="s.url"
              :href="s.url"
              target="_blank"
              rel="noopener noreferrer"
              :title="s.handle"
              :aria-label="s.name + ' ' + s.handle"
            >
              <img
                v-if="models.has(s.class)"
                class="site-model"
                width="42"
                height="42"
                :src="'/studio/' + (s.handle === '@kumir3com' ? 'kumir' : s.class) + '.webp'"
                loading="lazy"
                alt=""
              />
              <component v-else :is="s.icon" :size="22" />
              <span class="network-name"
                ><b>{{
                  s.class === 'direct'
                    ? l('Telegram · ЛС', 'Telegram DM', 'Telegram 私信')
                    : s.name
                        .replace(' · Telegram', '')
                        .replace('X / Twitter', 'X')
                        .replace('JetBrains Marketplace', 'JetBrains')
                }}</b
                ><small>{{ s.handle }}</small></span
              >
              <ArrowUpRight :size="14" />
            </a>
          </div>
        </article>
      </div>
    </div>
    <GlassDialog
      ref="mailDialog"
      mail
      :title="l('О чём напишем?', 'What’s the topic?', '邮件主题是什么？')"
      :description="
        l(
          'Выбери тему. Попробуем открыть почтовое приложение с нужным адресом. Если не получится, скопируй адрес.',
          'We’ll try to open your email app with the address filled in. You send the message. If no app is set up, copy the address.',
          '我们会尝试打开邮件应用并填入地址。邮件由你发送。未设置应用时，可以复制地址。',
        )
      "
    >
      <MailSelect
        v-model="recipient"
        :items="accounts"
        :topic="topic"
        :label="l('Тема письма', 'Email topic', '邮件主题')"
        @update:model-value="message = ''"
      />
      <template #buttons="{ close }">
        <button class="confirm" @click="launchMail">
          {{ l('Открыть почту', 'Open email app', '打开邮件') }}
        </button>
        <button aria-live="polite" @click="copy(recipient.email, t('contact.copied'), t('contact.copy'))">
          {{ message || t('contact.copy') }}
        </button>
        <button @click="close">{{ l('Отмена', 'Cancel', '取消') }}</button>
      </template>
    </GlassDialog>
  </section>
</template>
<script setup lang="ts">
import { prepareSweep, sectionSweep } from '../macos/liquid/sectionSweep';
import { usePreferencesStore } from '@/stores/preferences';
const prefs = usePreferencesStore();
const control = computed(() => (prefs.theme === 'macos26' ? GlassButton : 'button'));
const glassLink = computed(() => (prefs.theme === 'macos26' ? GlassButton : 'a'));
import { ref, computed, shallowRef } from 'vue';
import {
  AtSign,
  ArrowDown,
  ArrowUpRight,
  Heart,
  Laptop,
  FolderOpen,
  ArrowRight,
  Search,
  Mail,
} from 'lucide-vue-next';
import { useI18n } from '@/composables/useI18n';
import { useAddressCopy } from '@/composables/useAddressCopy';
import { projectEmails, socials } from '@/data/reach';
import MailSelect from '../ui/MailSelect.vue';
import { GlassButton } from '../macos/liquid/components';
import GlassDialog from '../macos/liquid/GlassDialog.vue';
import GlassButtonGroup from '../macos/liquid/GlassButtonGroup.vue';
import GlassActionButton from '../macos/liquid/GlassActionButton.vue';
import VisitorName from '../ui/VisitorName.vue';
const groupIcons = ['all', 'social', 'code', 'live', 'read', 'games', 'chat', 'other'];
const mailDialog = ref<InstanceType<typeof GlassDialog>>();
function launchMail() {
  mailDialog.value?.dismiss();
  window.location.href = 'mailto:' + recipient.value.email;
}
const { t, locale } = useI18n();
const l = (ru: string, en: string, zh: string) =>
  locale.value === 'ru' ? ru : locale.value === 'zh' ? zh : en;
const accounts = [...projectEmails].sort(
  (a, b) => Number(b.label === 'General') - Number(a.label === 'General'),
);
const ordered = [...socials].sort((a, b) => Number(b.name === 'Telegram') - Number(a.name === 'Telegram'));
const recipient = shallowRef(accounts[0]);
const { copy, message } = useAddressCopy();
function topic(name: string) {
  if (name === 'General') return l('Личное сообщение', 'Personal message', '个人消息');
  if (name === 'Partnerships') return l('Сотрудничество', 'Partnerships', '商务合作');
  return name;
}
const query = ref(''),
  channel = ref(0);
const placeholder = computed(() => l('Площадка или ник', 'Platform or username', '平台或用户名'));
const models = new Set([
  'gh',
  'tg',
  'tw',
  'x',
  'yt',
  'cb',
  'dc',
  'mx',
  'mh',
  'tt',
  'md',
  'ml',
  '2g',
  'fandom',
  'hoyo',
  'nikke',
  'blabla',
  'gl',
  'cf',
  'forge',
  'crates',
  'pypi',
  'direct',
  'docker',
  'jb',
]);
const groups = computed(() => [
  { model: 'laptop', title: l('Все', 'All', '全部'), ids: [] as string[] },
  { model: 'desk1', title: l('Соцсети', 'Social', '社交'), ids: ['tg', 'x', 'tt'] },
  {
    model: 'desk2',
    title: l('Код', 'Code', '编程'),
    ids: ['gh', 'cb', 'mh', 'gl', 'forge', 'cf', 'crates', 'pypi', 'docker', 'jb'],
  },
  { model: 'desk3', title: l('Стримы', 'Streams', '直播'), ids: ['tw', 'yt'] },
  { model: 'desk4', title: l('Читалки', 'Reading', '阅读'), ids: ['md', 'ml', 'fandom'] },
  { model: 'desk5', title: l('Игры', 'Games', '游戏'), ids: ['hoyo', 'nikke', 'blabla'] },
  { model: 'desk6', title: l('Чаты', 'Chat', '聊天'), ids: ['dc', 'mx', 'direct'] },
  { model: 'desk7', title: l('Разное', 'Other', '其他'), ids: [] as string[] },
]);
// Preserve real handles and URLs. Search ignores the spelling separator.
const normalize = (value: string) => value.toLowerCase().replace(/[_@-]/g, '');
const needle = computed(() => normalize(query.value.trim()));
const filtered = computed(() =>
  ordered.filter((s) => {
    const group = groups.value.findIndex((g) => g.ids.includes(s.class));
    return (
      (!channel.value || (group < 0 ? groups.value.length - 1 : group) === channel.value) &&
      normalize([s.name, s.handle, s.url].join(' ')).includes(needle.value)
    );
  }),
);
</script>
