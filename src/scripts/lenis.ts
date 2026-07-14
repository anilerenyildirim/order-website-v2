import Lenis from 'lenis';

/**
 * Lenis — SADECE masaüstü wheel için smooth scroll.
 * - Mobilde touch'a BAĞLANMAZ (native momentum kalsın, yoksa laggy).
 * - prefers-reduced-motion → tamamen kapalı.
 * - Native scroll'u sardığı için sticky + CSS scroll-timeline çalışır.
 *
 * SNAP YOK. İlke: kullanıcının ileri gitme isteği asla engellenmez/geri
 * çekilmez. Snap doğası gereği "en yakın noktaya çek" yaptığı için mouse'la
 * tık tık kaydıran kullanıcıyı geri çekiyordu. Sahne geçişleri artık yalnız
 * bu smooth takip + contain-eksen scroll-driven koreografiyle akıyor; adım-1'ler
 * zaten sahne sınırına hizalı olduğu için snap'siz de yerine oturuyor.
 */
const prefersReduced = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;
const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

/** Lenis yoksa (dokunmatik / reduced-motion) null kalir → cagiran native'e duser. */
let lenis: Lenis | null = null;

/**
 * Sahne gostergesi (SceneNav) buradan scroll eder — kendi scroll motorunu
 * kurmasin, tek motor Lenis kalsin. Lenis yokken native scrollIntoView'a duser:
 * reduced-motion'da aninda, dokunmatikte tarayicinin kendi yumusak scroll'u.
 */
export function scrollToScene(el: HTMLElement) {
  if (lenis) {
    lenis.scrollTo(el, { duration: 1.1 });
    return;
  }
  el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
}

if (!prefersReduced && !isTouch) {
  // Yerel const: raf closure'i null-kontrolsuz okusun (modul degiskeni daralmaz).
  const instance = new Lenis({
    // KONTROLLÜ AKIŞ: üstel interpolasyon (lerp). Girdi ne olursa olsun hedefe
    // sabit-yumuşak hızda yaklaşılır → tek tık da sert savuruş da benzer,
    // kontrollü bir mesafe akar; mouse DPI / touchpad hassasiyeti farkı sönümlenir.
    // Düşük lerp = daha uzun, daha sakin takip. İlerlemeyi bloklamaz: her aşağı
    // hamle hedefi aşağı taşır, ekran oraya akar.
    lerp: 0.075,
    smoothWheel: true,
    // Tek savuruşun taşıdığı mesafeyi hafifçe kıs → yüksek-DPI mouse'ta dev sıçrama yok.
    wheelMultiplier: 0.9,
    // Touch'a dokunma: momentum'u tarayıcıya bırak.
    syncTouch: false,
    touchMultiplier: 0,
  });
  lenis = instance;

  let rafId = 0;
  function raf(time: number) {
    instance.raf(time);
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
