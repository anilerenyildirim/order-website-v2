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
  // Sahne 8 snap noktası listesine GİRMEZ: uzun, okunan ve etkileşimli (demo
  // formu) bir sahne; snap hedefi olunca kullanıcı içinde dururken sayfa
  // kendiliğinden aşağı çekiyordu. Snap yalnız pinli sinematik sahneler (1-7).
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('main > section:not(.scene8)'),
  );
  snap.addElements(sections, { align: ['start'] });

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
