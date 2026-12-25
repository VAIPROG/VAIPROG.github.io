// Vue ports of GlassButton and GlassCard (see public/liquid-glass-LICENSE.txt).
import { defineComponent, h, ref, watch, type PropType } from 'vue';
import { usePreferencesStore } from '@/stores/preferences';

function glassComponent(card: boolean) {
  return defineComponent({
    name: card ? 'GlassCard' : 'GlassButton',
    props: {
      as: { type: String, default: card ? 'article' : 'button' },
      surface: String as PropType<'clear' | 'liquid' | 'hybrid' | 'frosted'>,
      tint: String,
    },
    setup(props, { slots }) {
      const store = usePreferencesStore();
      const layer = ref<HTMLCanvasElement>();
      watch(
        [layer, () => props.surface, () => props.tint],
        ([canvas, surface, tint], _, cleanup) => {
          if (!canvas) return;
          const reduced = matchMedia(
            '(prefers-reduced-transparency: reduce), (prefers-reduced-motion: reduce), (forced-colors: active)',
          );
          // Keep document glass composited by the browser on phones. Offscreen
          // canvas snapshots can lag a fast scroll or a translated title reflow.
          const phoneArticle = !!canvas.closest('.blog-root');
          const compact = matchMedia('(max-width: 768px), (pointer: coarse)');
          let visible = false,
            generation = 0;
          let stop: (() => void) | undefined;
          async function update() {
            const token = ++generation;
            stop?.();
            stop = undefined;
            if (!visible || reduced.matches || (phoneArticle && compact.matches) || !canvas) return;
            const kit = await import('./layer');
            if (token !== generation || !canvas.isConnected) return;
            if (!document.getElementById('liquid-glass-styles')) {
              const style = document.createElement('style');
              style.id = 'liquid-glass-styles';
              style.textContent = kit.GLASS_CSS;
              document.head.append(style);
            }
            stop = kit.mountLayer(
              canvas,
              card
                ? {
                    ...kit.cardOptions,
                    surface: surface ?? 'frosted',
                    look: { amount: 0.38, adaptive: true, color: tint },
                  }
                : {
                    surface: surface ?? (tint ? 'liquid' : 'hybrid'),
                    optics: tint ? { tintColor: tint } : undefined,
                    pull: true,
                  },
            );
          }
          const io = new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              if (visible === entry.isIntersecting) return;
              visible = entry.isIntersecting;
              void update();
            },
            { rootMargin: '160px 48px' },
          );
          io.observe(canvas.parentElement!);
          if (phoneArticle) compact.addEventListener('change', update);
          reduced.addEventListener('change', update);
          cleanup(() => {
            if (phoneArticle) compact.removeEventListener('change', update);
            generation++;
            io.disconnect();
            reduced.removeEventListener('change', update);
            stop?.();
          });
        },
        { flush: 'post' },
      );
      function highlight(event: PointerEvent) {
        const host = event.currentTarget as HTMLElement;
        if (host.hasAttribute('data-glass-ready') || event.pointerType === 'touch') return;
        const rect = host.getBoundingClientRect();
        host.style.setProperty('--lit-x', event.clientX - rect.left + 'px');
        host.style.setProperty('--lit-y', event.clientY - rect.top + 'px');
      }
      return () => {
        const enabled = store.theme === 'macos26';
        const content = slots.default?.() ?? [];
        if (!card && store.theme === 'win11') {
          const tag = props.as === 'a' ? 'fluent-anchor-button' : 'fluent-button';
          return h(tag, {appearance:props.tint ? 'primary' : undefined, type:tag==='fluent-button'?'button':undefined},content);
        }
        return h(
          props.as,
          {
            onPointermove: enabled ? highlight : undefined,
            type: props.as === 'button' ? 'button' : undefined,
            'data-glass-host': enabled ? (card ? 'card' : 'button') : undefined,
          },
          enabled
            ? [
                h('canvas', {
                  ref: layer,
                  'aria-hidden': 'true',
                  style: {
                    position: 'absolute',
                    zIndex: -1,
                    maxWidth: 'none',
                    pointerEvents: 'none',
                    width: 0,
                    height: 0,
                  },
                }),
                ...content,
              ]
            : content,
        );
      };
    },
  });
}
export const GlassButton = glassComponent(false);
export const GlassCard = glassComponent(true);
