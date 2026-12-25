import type { ObjectDirective } from 'vue';

// Convex squircle cross-section, following https://kube.io/blog/liquid-glass-css-svg/
// Precompute Snell refraction once along the rim. The flat interior has zero slope.
const bezel = 20;
const profile = Array.from({ length: 128 }, (_, i) => {
  const u = 1 - (i + 0.5) / 128;
  const height = (1 - u ** 4) ** 0.25;
  const incidence = Math.atan((u / height) ** 3);
  const refraction = Math.asin(Math.sin(incidence) / 1.5);
  return (12 + bezel * height) * Math.tan(incidence - refraction);
});
const peak = Math.max(...profile);

function maps(w: number, h: number, radius: number) {
  const rimWidth = Math.min(radius, bezel);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const offsets = ctx.createImageData(w, h);
  const shine = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const dy = y + 0.5 - h / 2;
    const ny = Math.sign(dy) * Math.max(0, Math.abs(dy) - h / 2 + radius);
    for (let x = 0; x < w; x++) {
      const k = 4 * (y * w + x);
      offsets.data[k] = offsets.data[k + 1] = 128;
      offsets.data[k + 3] = 255;
      const dx = x + 0.5 - w / 2;
      const nx = Math.sign(dx) * Math.max(0, Math.abs(dx) - w / 2 + radius);
      if (!nx && !ny) continue;
      const length = Math.sqrt(nx * nx + ny * ny);
      const depth = Math.max(0, radius - length);
      if (depth >= rimWidth) continue;
      const shift = (profile[Math.floor((depth / rimWidth) * 128)] * 127) / peak;
      offsets.data[k] -= (shift * nx) / length;
      offsets.data[k + 1] -= (shift * ny) / length;
      const light = Math.abs((nx * 0.5 - ny * 0.866) / length);
      shine.data[k] = shine.data[k + 1] = shine.data[k + 2] = 255;
      shine.data[k + 3] = 220 * light ** 2 * Math.exp(-depth / 3);
    }
  }
  ctx.putImageData(offsets, 0, 0);
  const displacement = canvas.toDataURL();
  ctx.putImageData(shine, 0, 0);
  return { displacement, highlight: canvas.toDataURL() };
}

const cleanups = new WeakMap<HTMLElement, () => void>();
export const vGlass: ObjectDirective<HTMLElement, string> = {
  mounted(el, { value }) {
    if (!('ResizeObserver' in window)) return;
    const enabled = matchMedia(
      (value === 'spot' ? '' : '(min-width: 768px) and ') +
        '(prefers-reduced-motion: no-preference) and (not (prefers-reduced-transparency: reduce))',
    );
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;width:0;height:0;pointer-events:none';
    svg.setAttribute('aria-hidden', 'true');
    const id = 'tahoe-' + value;
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage result="rim" preserveAspectRatio="none"/>
      <feDisplacementMap in="SourceGraphic" in2="rim" xChannelSelector="R" yChannelSelector="G" scale="${2 * peak}" result="bent"/>
      <feImage result="light" preserveAspectRatio="none"/>
      <feBlend in="bent" in2="light" mode="screen"/>
    </filter>`;
    document.body.append(svg);
    const images = svg.querySelectorAll('feImage');
    let timer = 0;
    function render() {
      el.style.removeProperty('backdrop-filter');
      if (!enabled.matches || !CSS.supports('backdrop-filter', 'url(#lens)')) return;
      const w = el.offsetWidth,
        h = el.offsetHeight;
      if (!w || !h || w * h > 450000) return;
      const data = maps(w, h, parseFloat(getComputedStyle(el).borderRadius));
      if (!data) return;
      images.forEach((img, i) => {
        img.setAttribute('width', String(w));
        img.setAttribute('height', String(h));
        img.setAttribute('href', i ? data.highlight : data.displacement);
      });
      el.style.backdropFilter = `blur(${value === 'dock' ? 1 : value === 'spot' ? 9 : 2}px) saturate(155%) url(#${id})`;
    }
    // Only move the reflection and vary optical strength during interaction.
    // Rebuilding the two bitmaps is reserved for actual size changes.
    const lens = svg.querySelector('feDisplacementMap')!;
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    let frame = 0,
      strength = 1,
      goal = 1;
    let x = 0,
      y = 0,
      dirty = false;
    let lastFrame = 0;
    function draw(now: number) {
      frame = 0;
      if (dirty) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--lit-x', x - rect.left + 'px');
        el.style.setProperty('--lit-y', y - rect.top + 'px');
        dirty = false;
      }
      if (strength !== goal && enabled.matches) {
        const elapsed = Math.min(48, now - lastFrame);
        lastFrame = now;
        strength += (goal - strength) * (1 - Math.exp(-elapsed / 60));
        if (Math.abs(goal - strength) < 0.005) strength = goal;
        lens.setAttribute('scale', String(2 * peak * strength));
        if (strength !== goal) schedule();
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function track(e: PointerEvent) {
      x = e.clientX;
      y = e.clientY;
      dirty = true;
      el.classList.add('lit');
      schedule();
    }
    function release() {
      if (!el.classList.contains('pressed')) return;
      el.classList.remove('pressed');
      goal = 1;
      schedule();
    }
    function leave() {
      release();
      el.classList.remove('lit');
    }
    el.addEventListener('pointermove', track, options);
    el.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0) return;
        track(e);
        goal = 1.38;
        el.classList.add('pressed');
      },
      options,
    );
    el.addEventListener('pointerleave', leave, options);
    el.addEventListener('pointercancel', leave, options);
    window.addEventListener('pointerup', release, options);
    window.addEventListener('blur', leave, options);
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(render, 90);
    });
    observer.observe(el);
    enabled.addEventListener('change', render);
    cleanups.set(el, () => {
      events.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      enabled.removeEventListener('change', render);
      clearTimeout(timer);
      svg.remove();
    });
  },
  unmounted(el) {
    cleanups.get(el)?.();
    cleanups.delete(el);
  },
};
