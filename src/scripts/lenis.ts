import Lenis from 'lenis';

/**
 * Lenis — SADECE masaüstü wheel için smooth scroll.
 * - Mobilde touch'a BAĞLANMAZ (native momentum kalsın, yoksa laggy).
 * - prefers-reduced-motion → tamamen kapalı.
 * - Native scroll'u sardığı için sticky + CSS scroll-timeline çalışır.
 */
const prefersReduced = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;
const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

if (!prefersReduced && !isTouch) {
  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    // Touch'a dokunma: momentum'u tarayıcıya bırak.
    syncTouch: false,
    touchMultiplier: 0,
  });

  let rafId = 0;
  function raf(time: number) {
    lenis.raf(time);
    rafId = requestAnimationFrame(raf);
  }
  rafId = requestAnimationFrame(raf);

  // Sekme gizliyken RAF'ı boşa harcama (perf/pil).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(raf);
    }
  });
}
