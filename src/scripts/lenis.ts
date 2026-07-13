import Lenis from 'lenis';
import Snap from 'lenis/snap';

/**
 * Lenis — SADECE masaüstü wheel için smooth scroll.
 * - Mobilde touch'a BAĞLANMAZ (native momentum kalsın, yoksa laggy).
 * - prefers-reduced-motion → tamamen kapalı.
 * - Native scroll'u sardığı için sticky + CSS scroll-timeline çalışır.
 *
 * Snap (sahneler-arası tek-hamle geçiş): Lenis her karede scroll'u JS ile
 * sürdüğünden CSS scroll-snap ile kavga eder → snap'i Lenis'in kendi motoru
 * yapar. Lenis yokken (dokunmatik / reduced-motion / JS kapalı) aynı işi CSS
 * proximity snap üstlenir (scroll.css, html:not(.lenis)).
 */
const prefersReduced = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;
const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

if (!prefersReduced && !isTouch) {
  const lenis = new Lenis({
    // TEMPERLENMİŞ TAKİP: sabit süre yerine üstel interpolasyon (lerp). Sert bir
    // touchpad savuruşu hedefi uzağa taşısa bile scroll oraya YUMUŞAK yaklaşır;
    // ara kareler atlanmaz → pinli sahnedeki adımlar/alt-durumlar sırayla akar,
    // sıçrama olmaz. Düşük lerp = daha uzun, daha sakin takip.
    lerp: 0.06,
    smoothWheel: true,
    // Tek savuruşun taşıdığı mesafeyi biraz kıs → alt-durum atlama riski azalır.
    wheelMultiplier: 0.9,
    // Touch'a dokunma: momentum'u tarayıcıya bırak.
    syncTouch: false,
    touchMultiplier: 0,
  });

  // Snap noktaları = sahne BAŞLARI (bölüm üstü). Pin içinde nokta YOK → scrub
  // aralığında kullanıcı serbest; çekim yalnız sahne sınırında hissedilir.
  // proximity + ~%40 viewport eşiği: sahne sınırının yakınında durursan nazikçe
  // çeker (tek hamlede sonraki sahne başına oturur); sınırdan uzakta —yani pinli
  // scrub'ın ortasında— hiç dokunmaz. mandatory DEĞİL.
  const snap = new Snap(lenis, {
    type: 'proximity',
    distanceThreshold: '40%',
    duration: 0.9,
    debounce: 280,
  });
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('main > section'),
  );
  // Son bölüm (Sahne 8) viewport'tan uzun → başına snap'lenince "Demo talep et"
  // ve footer alt kenardan kırpılıyor. Onu SONA hizala: snap sayfa sonuna oturur.
  snap.addElements(sections.slice(0, -1), { align: ['start'] });
  const last = sections.at(-1);
  if (last) snap.addElement(last, { align: ['end'] });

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
