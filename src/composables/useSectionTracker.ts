import { onMounted, onUnmounted } from 'vue';

// Measure after layout changes (translations, filters, media), never during a fling.
export function useSectionTracker(select: (hash: string) => void, ratio: number, limit = Infinity) {
  let points: { hash: string; top: number }[] = [];
  let observer: ResizeObserver | undefined;
  let threshold = 0;
  function follow() {
    const y = window.scrollY + threshold;
    let hash = '#hero';
    for (const point of points) {
      if (point.top > y) break;
      hash = point.hash;
    }
    select(hash);
  }
  onMounted(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.main-page > section[id]'));
    if (!sections.length) return;
    function measure() {
      threshold = Math.min(limit, window.innerHeight * ratio);
      const y = window.scrollY;
      points = sections.map(el => ({ hash: '#' + el.id, top: el.getBoundingClientRect().top + y }));
      follow();
    }
    observer = new ResizeObserver(measure);
    sections.forEach(el => observer!.observe(el));
    observer.observe(document.documentElement);
    window.addEventListener('scroll', follow, { passive: true });
  });
  onUnmounted(() => {
    observer?.disconnect();
    window.removeEventListener('scroll', follow);
  });
  return follow;
}
