import { nextTick } from 'vue';

type Kit = typeof import('./glass-sweep');
let kit: Promise<Kit | null> | undefined;
let pending = false;

function allowed() {
  return (
    document.documentElement.dataset.theme === 'macos26' &&
    !matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches
  );
}
export function prepareSweep() {
  if (allowed() && 'startViewTransition' in document) {
    kit ??= import('./glass-sweep')
      .then((api) => {
        if (allowed()) api.warmSweep();
        return api;
      })
      .catch(() => {
        kit = undefined;
        return null;
      });
  }
}

// Preserve the lens on devices that intentionally skip the WebGL shader.
// The browser composites the two snapshots. No page-sized JS bitmap per frame.
function reveal(x: number, y: number, change: () => void | Promise<void>) {
  if (!allowed() || !document.startViewTransition || document.hidden) {
    change();
    return;
  }
  const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
  const center = x + 'px ' + y + 'px';
  const style = document.createElement('style');
  style.textContent = `
    ::view-transition-old(root), ::view-transition-new(root){
      animation:none;mix-blend-mode:normal;transform-origin:${center};
    }
    ::view-transition-new(root){z-index:1}
  `;
  document.head.append(style);
  try {
    const vt = document.startViewTransition(change);
    vt.finished.then(
      () => style.remove(),
      () => style.remove(),
    );
    vt.ready
      .then(() => {
        const root = document.documentElement;
        const timing = { duration: 680, easing: 'cubic-bezier(.22,.65,.25,1)', fill: 'both' as const };
        root.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.075)', filter: 'blur(3px)' }], {
          ...timing,
          pseudoElement: '::view-transition-old(root)',
        });
        root.animate(
          [
            {
              clipPath: 'circle(0px at ' + center + ')',
              transform: 'scale(1.10)',
              filter: 'brightness(1.34) saturate(1.45)',
            },
            { clipPath: 'circle(' + radius + 'px at ' + center + ')', transform: 'scale(1)', filter: 'none' },
          ],
          { ...timing, pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => vt.skipTransition());
  } catch {
    style.remove();
    change();
  }
}

export async function sectionSweep(event: MouseEvent) {
  const link = event.currentTarget;
  if (
    !(link instanceof HTMLAnchorElement) ||
    !allowed() ||
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey
  )
    return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (pending) return;
  void runSweep(link, () => {
    if (!target.isConnected) return;
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.scrollIntoView({ behavior: 'instant' });
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
}

// Invalidate delayed transitions so the last language selection always wins.
let revision = 0;
export function languageSweep(origin: HTMLElement | undefined, apply: () => void) {
  const request = ++revision;
  if (!origin || !allowed() || pending) {
    apply();
    return;
  }
  void runSweep(origin, () => {
    if (request === revision) apply();
  });
}

async function runSweep(origin: HTMLElement, apply: () => void) {
  pending = true;
  const rect = origin.getBoundingClientRect();
  let done = false;
  function change() {
    if (done) return;
    done = true;
    pending = false;
    apply();
    return nextTick();
  }
  prepareSweep();
  const api = await Promise.race([
    kit,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
  ]);
  try {
    if (
      api &&
      allowed() &&
      api.sweepPage({
        ...api.sweepFrom(origin, 'center'),
        work: Promise.resolve(),
        change,
        colors: ['#4338ca', '#376bff', '#60cdff', '#c7faff'],
        tune: { gather: 90, snap: 120, run: 800 },
      })
    ) {
      window.setTimeout(change, 1200);
      return;
    }
  } catch {
    /* A disappearing graphics context must not strand the link. */
  }
  reveal(rect.left + rect.width / 2, rect.top + rect.height / 2, change);
}
