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
    kit ??= import('./glass-sweep').catch(() => null);
  }
}

function ripple(x: number, y: number) {
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:clip;z-index:1400';
  const wave = document.createElement('div');
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  wave.style.cssText = `position:absolute;left:${x - radius}px;top:${y - radius}px;width:${2 * radius}px;height:${2 * radius}px;
    background:radial-gradient(closest-side,transparent 62%,#6145ff18 75%,#2baeff52 87%,#acfaff80 93%,transparent)`;
  layer.append(wave);
  document.body.append(layer);
  const animation = wave.animate(
    [
      { transform: 'scale(.02)', opacity: 1 },
      { transform: 'scale(1.12)', opacity: 0 },
    ],
    { duration: 680, easing: 'cubic-bezier(.2,.65,.28,1)' },
  );
  animation.finished.then(
    () => layer.remove(),
    () => layer.remove(),
  );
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
  const api = await Promise.race([kit, new Promise<null>((resolve) => setTimeout(() => resolve(null), 100))]);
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
  change();
  if (allowed()) ripple(rect.left + rect.width / 2, rect.top + rect.height / 2);
}
