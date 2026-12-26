<template>
  <div class="cat-stage">
    <div class="orbit" aria-hidden="true"></div>
    <button
      class="cat-hit"
      type="button"
      :aria-label="name + ' • ' + hint"
      @pointerdown="start"
      @pointermove="move"
      @pointercancel="pointer = null"
      @pointerup="pointer = null"
      @click="pet"
      @keydown.left.prevent="turn(-0.3)"
      @keydown.right.prevent="turn(0.3)"
    >
      <img
        v-show="!ready"
        width="480"
        height="480"
        :src="'/studio/' + name + '.webp'"
        loading="lazy"
        alt=""
      />
      <canvas v-show="ready" ref="canvas" />
      <span v-if="count" :key="count" class="purr" aria-live="polite">{{ reply }}</span>
    </button>
    <span class="cat-id">VAI / {{ name.toUpperCase() }}</span>
    <small class="drag-tip">{{ failed ? l('Режим 2D', '2D mode', '2D 模式') : loading ? '…' : hint }}</small>
  </div>
</template>
<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue';
import { useI18n } from '@/composables/useI18n';
import { usePreferencesStore } from '@/stores/preferences';
const prefs = usePreferencesStore();
const { locale } = useI18n();
const l = (a: string, b: string, c: string) => (locale.value === 'ru' ? a : locale.value === 'zh' ? c : b);
const hint = computed(() => l('Нажми или потяни ↔', 'Tap or drag ↔', '轻触或拖动 ↔'));
const { name } = defineProps<{ name: string }>();
const canvas = ref<HTMLCanvasElement>(),
  ready = ref(false),
  loading = ref(false),
  failed = ref(false),
  count = ref(0);
const reply = computed(() => {
  const visitor = prefs.userName;
  if (name === 'lucky')
    return visitor
      ? l('Мур, ' + visitor + '!', 'Purr, ' + visitor + '!', visitor + '，喵！')
      : l('Мур!', 'Purr!', '喵！');
  const lines = [
    visitor
      ? l('Привет, ' + visitor + '!', 'Hey, ' + visitor + '!', visitor + '，你好！')
      : l('Слышишь бит?', 'Hear the beat?', '听到节奏了吗？'),
    l('Ещё один трек?', 'One more song?', '再听一首？'),
    l('Лови ритм ♫', 'Feel the beat ♫', '跟着节奏 ♫'),
  ];
  return lines[(phrase.value - 1) % lines.length];
});
let pointer: number | null = null,
  last = 0,
  distance = 0,
  angle = 0,
  dead = false;
let queued = false,
  frame = 0,
  reactToTap: (() => void) | undefined;
let draw = () => {},
  dispose = () => {};
function start(e: PointerEvent) {
  pointer = e.pointerId;
  last = e.clientX;
  distance = 0;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
}
function move(e: PointerEvent) {
  if (pointer !== e.pointerId) return;
  const dx = e.clientX - last;
  last = e.clientX;
  distance += Math.abs(dx);
  if (distance > 4) turn(dx * 0.014);
}
function turn(delta: number) {
  angle += delta;
  activate();
  draw();
}
const phrase = ref(0);
let replyTimer = 0;
function pet(e: MouseEvent) {
  if (e.detail && distance > 4) return;
  phrase.value++;
  count.value = phrase.value;
  clearTimeout(replyTimer);
  replyTimer = window.setTimeout(() => {
    count.value = 0;
  }, 2000);
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motion) {
    if (reactToTap) reactToTap();
    else queued = true;
  }
  activate();
  if (motion && failed.value)
    (e.currentTarget as HTMLElement).animate(
      name === 'lucky'
        ? [{ translate: '0 0' }, { translate: '0 -6%' }, { translate: '0 0' }]
        : [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '4deg' }, { rotate: '0deg' }],
      { duration: 520 },
    );
}
async function activate() {
  if (ready.value || loading.value || failed.value) return;
  loading.value = true;
  try {
    const [T, { GLTFLoader }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
    ]);
    if (dead) return;
    const { scene: model } = await new GLTFLoader().loadAsync('/studio/' + name + '.glb');
    if (dead || !canvas.value) return;
    const renderer = new T.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true });
    renderer.setSize(720, 720, false);
    renderer.toneMapping = T.AgXToneMapping;
    const scene = new T.Scene(),
      pivot = new T.Group();
    if (name === 'lucky') {
      // The face, disk and inlaid heart share a pivot in the coin's centre.
      const group = new T.Group();
      group.position.y = 4.014;
      model.add(group);
      for (const part of [...model.children]) {
        if (['Coin', 'Face', 'Heart001'].includes(part.name)) group.attach(part);
      }
      const slot = model.getObjectByName('Slot')!;
      const home = group.position.y;
      const depth = home - slot.position.y + 0.56;
      // Keep the coin parallel to the slot even when the user rotates Lucky.
      group.position.x = slot.position.x;
      group.position.z = slot.position.z;
      const outline = new T.Shape();
      for (let n = 0; n < 10; n++) {
        const radius = n % 2 ? 0.184 : 0.407;
        const angle = Math.PI / 2 + (n * Math.PI) / 5;
        const x = radius * Math.cos(angle),
          y = radius * Math.sin(angle);
        if (n === 0) outline.moveTo(x, y);
        else outline.lineTo(x, y);
      }
      outline.closePath();
      const star = new T.Mesh(
        new T.ExtrudeGeometry(outline, {
          depth: 0.06,
          bevelSize: 0.025,
          bevelThickness: 0.02,
          bevelSegments: 1,
        }),
        new T.MeshStandardMaterial({
          color: 0xffca24,
          emissive: 0xff9600,
          emissiveIntensity: 0.65,
          roughness: 0.32,
        }),
      );
      star.visible = false;
      model.add(star);
      reactToTap = () => {
        if (frame) return;
        const start = performance.now();
        const tick = (now: number) => {
          const elapsed = Math.max(0, now - start);
          const fall = Math.min(1, elapsed / 485);
          const burst = Math.min(1, Math.max(0, (elapsed - 485) / 510));
          const refill = Math.min(1, Math.max(0, (elapsed - 995) / 420));
          group.visible = fall < 1 || refill > 0;
          group.position.y = refill > 0 ? home + 0.57 * (1 - refill) ** 3 : home - depth * fall ** 2;
          group.scale.setScalar(refill > 0 ? Math.min(1, refill * 2.2) : 1);
          star.visible = burst > 0 && burst < 1;
          if (star.visible) {
            star.position.set(slot.position.x, slot.position.y + 0.26 + 0.76 * burst, slot.position.z);
            star.rotation.y = -pivot.rotation.y;
            star.rotation.z = 0.42 * (burst - 0.5);
            star.scale.setScalar(Math.sin(Math.PI * burst) ** 0.62);
          }
          draw();
          frame = refill < 1 ? requestAnimationFrame(tick) : 0;
        };
        frame = requestAnimationFrame(tick);
      };
    }
    if (name === 'mio') {
      const head = new T.Group();
      head.position.y = 1.45;
      model.add(head);
      const eyes = new Map<TMesh, number>();
      type TMesh = import('three').Object3D;
      for (const part of [...model.children]) {
        if (
          part === head ||
          /^(Coat|Sleeve|Hood|Tip|Scarf|Wrap)/.test(part.name) ||
          (part.name.startsWith('stroke') && part.position.y < 1.25)
        )
          continue;
        if (/^(Eye|Light|Iris|Pupil|Glint)/.test(part.name)) eyes.set(part, part.scale.y);
        head.attach(part);
      }
      const notes = new T.Group();
      const tint = new T.MeshBasicMaterial({ color: 0xff87cd });
      const orb = new T.Mesh(new T.SphereGeometry(0.125, 10, 8), tint);
      orb.scale.set(1.3, 0.84, 0.55);
      const stem = new T.Mesh(new T.BoxGeometry(0.055, 0.51, 0.05), tint);
      stem.position.set(0.13, 0.24, 0);
      const flag = new T.Mesh(new T.BoxGeometry(0.21, 0.1, 0.05), tint);
      flag.position.set(0.22, 0.45, 0);
      flag.rotation.z = -0.25;
      notes.add(orb, stem, flag);
      notes.visible = false;
      model.add(notes);
      reactToTap = () => {
        if (frame) return;
        const start = performance.now();
        const direction = count.value % 2 ? 1 : -1;
        const tick = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / 1350));
          const envelope = Math.sin(Math.PI * t);
          const beat = Math.sin(t * Math.PI * 4);
          head.rotation.z = 0.17 * beat * envelope * direction;
          head.rotation.x = 0.18 * envelope * (0.5 - 0.5 * Math.cos(t * Math.PI * 6));
          head.rotation.y = 0.18 * envelope * direction;
          const blink = Math.max(0, 1 - Math.abs(t - 0.34) * 14);
          for (const [eye, scale] of eyes) eye.scale.y = scale * (1 - blink * 0.92);
          notes.visible = t < 1;
          notes.position.set(-1.88 + 0.15 * beat, 2.65 + 1.46 * t, 0.5);
          notes.rotation.y = -pivot.rotation.y;
          notes.rotation.z = 0.25 * beat;
          notes.scale.setScalar(envelope * 1.28);
          draw();
          frame = t < 1 ? requestAnimationFrame(tick) : 0;
        };
        frame = requestAnimationFrame(tick);
      };
    }
    const box = new T.Box3().setFromObject(model);
    model.position.sub(box.getCenter(new T.Vector3()));
    pivot.add(model);
    scene.add(pivot);
    const size = name === 'mio' ? 2.9 : 2.7;
    const camera = new T.OrthographicCamera(-size, size, size, -size, 0.1, 40);
    camera.position.set(0, name === 'mio' ? 1 : 3.4, 12);
    camera.lookAt(0, 0, 0);
    scene.add(new T.HemisphereLight(0xfff6fc, 0xc6d0ff, 1.9));
    for (const [x, y, z, color, intensity] of [
      [-4, 6, 5, 0xffe1cc, 3],
      [4, 3, 4, 0xb4d7ff, 1.6],
      [1, 4, -4, 0xffacee, 4],
    ]) {
      const sun = new T.DirectionalLight(color, intensity);
      sun.position.set(x, y, z);
      scene.add(sun);
    }
    dispose = () => {
      model.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          for (const m of [o.material].flat()) m.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    };
    draw = () => {
      pivot.rotation.y = angle - (name === 'mio' ? 0.15 : 0.32);
      renderer.render(scene, camera);
    };
    draw();
    ready.value = true;
    if (queued) reactToTap?.();
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
onBeforeUnmount(() => {
  dead = true;
  clearTimeout(replyTimer);
  cancelAnimationFrame(frame);
  dispose();
});
</script>
<style scoped>
.purr {
  max-width: 67%;
  overflow-wrap: anywhere;
  font-size: clamp(12px, 1.3vw, 16px);
}
.cat-hit {
  touch-action: pan-y pinch-zoom;
  cursor: grab !important;
}
.cat-hit:active {
  cursor: grabbing !important;
}
canvas {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.drag-tip {
  position: absolute;
  bottom: 6px;
  pointer-events: none;
}
</style>
