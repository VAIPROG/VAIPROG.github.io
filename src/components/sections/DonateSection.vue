<template>
  <section id="donate" class="reach supporters" aria-labelledby="support-heading">
    <div class="reach-wrap">
      <header class="reach-top">
        <h2 id="support-heading">{{ t('contact.donateTitle') }}</h2>
        <component
          :is="glassLink"
          as="a"
          class="jump"
          @pointerenter="prepareSweep"
          @focus="prepareSweep"
          @click="sectionSweep"
          href="#contact"
          ><Mail :size="16" />{{ t('contact.title') }}<ArrowUp :size="15"
        /></component>
      </header>
      <div class="reach-grid">
        <article class="sheet lucky">
          <div class="title-strip"><Heart :size="16" /> {{ person }} <span>03</span></div>
          <Mascot :key="person" :name="person" />
          <GlassButtonGroup
            class="rail cast"
            :items="[
              { icon: 'lucky', text: 'Lucky' },
              { icon: 'mio', text: 'Mio' },
            ]"
            :active="person === 'mio' ? 1 : 0"
            :label="l('Маскот', 'Mascot', '吉祥物')"
            @pick="person = $event ? 'mio' : 'lucky'"
          />
        </article>
        <article class="sheet receipt">
          <div class="title-strip"><Wallet :size="16" /> {{ t('nav.donate') }} <span>04</span></div>
          <div class="receipt-content">
            <h3>{{ l('На что пойдут донаты?', 'What does it fund?', '捐赠用在哪里？') }}</h3>
            <p>
              {{
                l(
                  'На хостинг моих проектов, домены и чай для ночных сборок. Спасибо, что помогаете!',
                  'Hosting, domain renewals and tea for late-night builds. Thanks for helping!',
                  '用于托管项目、续费域名，还有深夜写代码时的一杯茶。谢谢你的支持！',
                )
              }}
            </p>
            <GlassButtonGroup
              class="rail"
              :items="[
                { icon: 'pay', text: l('Сервисы', 'Platforms', '平台') },
                { icon: 'coin', text: t('donate.crypto') },
              ]"
              :active="crypto ? 1 : 0"
              :label="t('nav.donate')"
              @pick="crypto = Boolean($event)"
            />

            <div v-if="!crypto" class="ways">
              <a
                v-for="way in ways"
                :key="way.name"
                :href="way.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img class="mini" :src="'/studio/' + way.model + '.webp'" alt="" loading="lazy" />
                <strong>{{ way.name }}</strong><small>{{ way.hint }}</small
                ><ArrowUpRight :size="17" />
              </a>
            </div>
            <div v-else class="coins">
              <div class="tokens">
                <component
                  :is="control"
                  v-for="c in cryptos"
                  :key="c.id"
                  :title="c.name"
                  :aria-pressed="wallet === c"
                  @click="
                    wallet = c;
                    message = '';
                  "
                >
                  <img class="mini" :src="'/studio/' + c.id + '.webp'" alt="" />{{ c.id.toUpperCase() }}
                </component>
              </div>
              <b>{{ wallet.name }}</b>
              <code>{{ wallet.address }}</code>
              <GlassButton
                class="ink-btn"
                tint="#3366ef"
                @click="copy(wallet.address, t('contact.copied'), t('contact.copy'))"
                ><Copy :size="15" /><span aria-live="polite">{{
                  message || l('Скопировать адрес', 'Copy address', '复制地址')
                }}</span></GlassButton
              >
            </div>
            <div class="tear">
              <span>VAI_PROG</span><Heart :size="16" fill="currentColor" /><span
                class="barcode"
                aria-hidden="true"
              ></span>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import GlassButtonGroup from '../macos/liquid/GlassButtonGroup.vue';
import { prepareSweep, sectionSweep } from '../macos/liquid/sectionSweep';
import { usePreferencesStore } from '@/stores/preferences';
const prefs = usePreferencesStore();
const control = computed(() => (prefs.theme === 'macos26' ? GlassButton : 'button'));
const glassLink = computed(() => (prefs.theme === 'macos26' ? GlassButton : 'a'));
import { ref, computed, shallowRef } from 'vue';
import { ArrowUp, Mail, Wallet, Copy, Heart, ArrowUpRight } from 'lucide-vue-next';
import { GlassButton } from '../macos/liquid/components';
import { useI18n } from '@/composables/useI18n';
import { useAddressCopy } from '@/composables/useAddressCopy';
import { cryptos } from '@/data/reach';
const { t, locale } = useI18n();
const l = (ru: string, en: string, zh: string) =>
  locale.value === 'ru' ? ru : locale.value === 'zh' ? zh : en;
import Mascot from './Mascot.vue';
const person = ref('lucky'),
  crypto = ref(false),
  wallet = shallowRef(cryptos[0]);
const { copy, message } = useAddressCopy();
const ways = computed(() => [
  {
    name: 'DonationAlerts',
    href: 'https://dalink.to/vai_prog',
    model: 'da',
    hint: l('Разово', 'One-time', '单次'),
  },
  {
    name: 'Patreon',
    href: 'https://patreon.com/VAI_PROG',
    model: 'patreon',
    hint: l('Подписка', 'Membership', '订阅'),
  },
  {
    name: l('ЮMoney', 'YooMoney', 'YooMoney'),
    href: 'https://yoomoney.ru/fundraise/1GA2JV51324.260304',
    model: 'yoo',
    hint: 'RUB',
  },
]);
</script>
