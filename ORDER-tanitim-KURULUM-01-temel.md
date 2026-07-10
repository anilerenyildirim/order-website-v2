# ORDER Tanıtım Sitesi — KURULUM 01: Temel + Hero

## Amaç
Yeni ORDER tanıtım sitesinin **temelini** kur: proje iskeleti, tasarım token'ları, sistem-adaptif hibrit kabuk, Lenis, ve çekirdek **ScreenSurface** ("çerçevesiz yaşayan ekran") bileşeni + **Hero/Boot** + tek bir "canlı içerik" ispatı (Sahne 1: WhatsApp akışı).

Bu slice bittiğinde tarayıcıda smoke-test edilecek. Onaylanmadan Sahne 2–8'e geçilmeyecek. Amaç: 8 sahneyi baştan basmak değil, **çekirdek mekaniği ve hissi doğrulamak.**

## Bağlam (ne yapıyoruz, neden)
Apple / Linear / Vercel dilinde, hafif ama sinematik bir tanıtım sitesi. Mekanik şu:
- Sayfada **çerçevesiz, boşlukta yüzen bir arayüz yüzeyi** (bezel/stok telefon YOK) sabit bir çapa gibi durur.
- Scroll ilerledikçe **yanındaki başlıklar** ve **yüzeyin içindeki canlı içerik** değişir. Yüzey gelip-gitmez; hikâye onun etrafında ve içinde akar.
- İçerik durağan screenshot değil, **canlı DOM** — mesaj baloncukları girer, listeler içeride kayar, wizard tık-tık ilerler.

## Stack ve KESİN kısıtlar
- **Astro (latest) + TypeScript.**
- **Tailwind 4** (CSS-first `@theme`) yalnızca layout/utility için; imza efektler (scroll-driven keyframes, glass, gölge, ScreenSurface) ayrı bir **custom CSS katmanında**, token'lara bağlı.
- **Tek runtime bağımlılığı: Lenis (~3KB).** Başka animasyon/UI kütüphanesi YASAK — framer-motion, GSAP, AOS, Locomotive, hiçbiri. Efektler native CSS.
- **Animasyon motoru: native CSS scroll-driven** (`animation-timeline: scroll()` / `view()`). Fallback için `@supports (animation-timeline: view())`.
- Hedef: **Cloudflare Pages** (static output). Build Node 24.
- Erişilebilirlik: `prefers-reduced-motion` her animasyonda onurlandırılacak.

## Dizin yapısı (öneri)
```
src/
  pages/index.astro
  layouts/Base.astro
  components/
    ScreenSurface.astro        # çekirdek yüzen ekran bileşeni
    screens/
      BootScreen.astro         # "ORDER" boot
      WhatsAppScreen.astro     # Sahne 1 canlı akış
    Hero.astro
  styles/
    tokens.css                 # tek kaynak: renk/tema/tipografi token'ları
    base.css
    surface.css                # ScreenSurface + glass + gölge
    scroll.css                 # scroll-driven keyframes
  scripts/
    lenis.ts                   # sadece masaüstü wheel
  fonts/                       # self-hosted subset variable
public/
astro.config.mjs
```

## Tasarım token'ları (`tokens.css`) — KİLİTLENDİ
Marka kimliği: **Siyah + Beyaz + Kırmızı.** Kırmızı hem marka rengi hem varsayılan ortam ışığı. Altın ve yeşil renk paleti değil, **sahneye özel geçici ortam gradları** (aşağıdaki "Ortam ışığı" bölümü).

**Dark tema (ANA tema) — gerçek değerler:**
- `--bg: #0A0A0B` — siyah ama derinlikli (saf `#000` yalnız en dip boşluklar)
- `--surface: #141417` — yüzen yüzey
- `--surface-2: #1D1D21`
- `--text: #F4F3F1` — kırık beyaz (gövde), `--text-strong: #FFFFFF` (vurgu)
- `--muted: #9B9BA1` — ikincil metin
- `--accent: #CE1B2E` — **marka kırmızısı + varsayılan ortam ışığı** (basış `#A8142A`)
- `--accent-contrast: #FFFFFF` — accent üstü metin (kırmızı CTA'da beyaz)
- `--gold: #C9A227` — yalnız çizgi/detay; metin gerektiğinde `#D9BE6B`
- `--ctx-green: #4E8D6E` — yalnız WhatsApp bağlamı; baloncuk zemini `#16241E`
- `--edge: rgba(255,255,255,0.08)` — cam hairline; altın glint `rgba(201,162,39,0.35)`

**Light tema (hibrit ikincil):**
- `--bg: #F7F6F3`, `--surface: #FFFFFF`, `--text: #17171A`, `--muted: #5B5B61`
- `--accent: #B3172A` (kontrast için koyulaştırılmış kırmızı)
- `--gold` metinde bronza döner `#7E6414` (çizgi hâlâ `#C9A227`), `--ctx-green: #2F6B4F`

**Kurallar:**
- **Hibrit dark/light:** `prefers-color-scheme` ile, saf CSS. **JS YOK, FOUC YOK, localStorage toggle YOK** (şimdilik sadece sistem temasını dinle).
- `--accent` **her iki temada WCAG AA** kontrastı geçmeli (kırmızı CTA üstü beyaz metin ≥ AA large).
- **Kullanım oranı disiplini:** ~%90 siyah+beyaz, ~%7 kırmızı (tek marka vurgusu), ~%2 altın (yalnız çizgi/glint, ASLA dolgu/glow), yeşil yalnız WhatsApp bağlamı. Bu oran bozulursa "pavyon" olur — koru.
- **Tipografi:** self-hosted, subset'lenmiş **variable** font, `preload`, `font-display: swap`. Öneri: **Geist Sans** (gövde + UI). İhtişamlı hero başlığında rafine bir serif (kurumsal-lüks otorite) opsiyonel — Cali'ye sor / iki varyant bırak. Swap edilebilir olsun.

## Ortam ışığı — accent = spotlight (imza mekanik)
Accent dağınık renk DEĞİL; siyaha köşeden vuran bir **ortam ışığı**. Aynı anda sahnede **tek renk** olur; sahne sahne yumuşak morph eder (film color-grade gibi). Pavyondan ayıran tam bu: hiçbir an iki accent yan yana durmaz.

- **Tek kaynak:** canlı bir `--accent` custom property. Köşe-ışığı katmanı, cam-kenar yansıması ve CTA — hepsi ondan okur. Üç ayrı yere renk gömme; tek değişken, hepsi birlikte değişir.
- **Köşe ışığı:** tek bir `radial-gradient` katmanı, siyah zemin üstünde. Düşük opaklık, **abartısız.** `backdrop-filter` yığını YOK.
  - **Banding'siz kural:** son durak ASLA `transparent` keyword'ü OLMAZ (= şeffaf siyah, çamurlu halka + bant yapar). Accent'in kendi RGB'sini alfa 0'a söndür ve `in oklab` interpole et:
    ```css
    radial-gradient(circle at 14% 10% in oklab,
      rgb(from var(--accent) r g b / 0.28),
      rgb(from var(--accent) r g b / 0) 60%);
    ```
  - Glow **statik** — pulse/hareket YOK. Tek `position: fixed` katman, scroll'da repaint etmez.
- **Dither / noise katmanı (ZORUNLU):** koyu zeminde gradient banding'i kırmak için full-bleed **sabit** bir grain katmanı. Inline SVG `feTurbulence` (fractalNoise) data-URI, `mix-blend-mode: overlay`, `opacity: ~0.04`, `pointer-events: none`, statik (animasyon YOK). Hem banding'i bitirir hem premium film-grain dokusu verir. Neredeyse sıfır ağırlık.
- **Cam kenar yansıması:** `ScreenSurface`'in üst/sol kenarı `--accent`'i yakalar (ince `border-top`/`border-left` accent tint + hafif accent `box-shadow` glow). Gerisi karanlıkta erir. Abartısız parlama.
- **Sahne gradları (`--accent` scroll'a bağlı morph):**
  - Varsayılan / hero / nötr sahneler → **kırmızı** `#CE1B2E` (8 sahnenin ~%80'i)
  - Sahne 1 WhatsApp/mesajlaşma → geçici **yeşil** `#4E8D6E` ("müşteri/mesajlaşma" işareti), sonra kırmızıya döner
  - Sahne 6 ciro/muhasebe → geçici **altın** `#C9A227` ("para/gösteriş"), sonra kırmızıya döner
- **Geçiş:** ani switch değil. `--accent`'i `@property --accent { syntax:'<color>'; inherits:true }` ile kaydet → yumuşak interpolasyon; geçişi scroll ilerlemesine bağla (sahneye girerken kırmızı → altına/yeşile ısınır). `@property` yoksa fallback: iki köşe-ışığı katmanı crossfade.
- **Hafiflik:** tek gradient katmanı + custom property geçişi. Compositor dostu, mobilde de akıcı.
- Bu slice'ta: varsayılan kırmızı ortam ışığı + Sahne 1'de yeşile morph çalışır durumda olsun (mekaniğin ispatı).

## Lenis (`lenis.ts`)
- **Sadece masaüstü wheel** için smooth. Mobilde Lenis'i touch'a **bağlama** — native dokunmatik momentum devrede kalsın (yoksa laggy hisseder).
- `prefers-reduced-motion: reduce` → Lenis tamamen kapalı.
- Native scroll'u sardığı için `position: sticky` ve CSS scroll-timeline çalışmaya devam eder — bunu bozma.

## Çekirdek bileşen: `ScreenSurface`
"Boşlukta yüzen çerçevesiz ekran yüzeyi." Referans dil: bezelsiz UI, yumuşak dağınık gölge, kömür zemin, kademeli kompozisyon.
- Çerçeve/bezel **YOK**. Yuvarlatılmış köşe (`border-radius`), `overflow: hidden`.
- Kenarlar sayfaya **yumuşak maskeyle erir** (`mask` ile feather ya da ince iç gölge) — sert kesik yok.
- Altında **yumuşak, geniş, temaya-uyumlu gölge/glow**: dark'ta hafif `--accent` glow (ortam rengiyle birlikte morph eder) + derinlik gölgesi; light'ta yumuşak drop shadow. Bu gölge "yüzme" hissinin sırrı — iyi kalibre et, kötüsü düz dikdörtgen gibi ucuz durur.
- **Kenar accent yansıması:** üst/sol kenar `--accent`'i yakalar (ince accent tint), böylece köşe ortam ışığı yüzeyde "belli olur". Sahne rengi değişince kenar da değişir — tek `--accent`'ten okur.
- **Liquid glass:** ölçülü. `backdrop-filter: blur()` yalnızca **statik küçük alanlarda** (yüzey kenarı, bildirim banner'ı). Scroll'la sürekli hareket eden büyük alanların arkasında **YASAK** (mobil FPS katili). Mobilde blur yarıçapı kısılır / bazı yüzeylerde yarı-saydam dolgu + ince kenara iner.
- **Slot tabanlı:** içine herhangi bir ekran içeriği girer (`<slot />`).
- Opsiyonel çok hafif perspektif tilt (masaüstü); mobilde düz.

## Hero + Boot (Sahne 0→1)
- **Masaüstü: iki sütun.** Sol: ihtişamlı başlık *"ORDER — Modern işletmeler için Müşteri Takip Sistemi."* Sağ: `ScreenSurface`.
- Başlık girişi: staggered reveal, **sadece `transform`/`opacity`** (compositor). Yumuşak ease-in-out, lineer değil.
- **Ortam:** açılışta **kırmızı köşe ışığı** siyaha vurur, cam yüzey üst-sol kenarında kırmızıyı yakalar. Varsayılan ortam bu (`--accent: #CE1B2E`).
- **Boot:** `ScreenSurface` içinde koyu ekran → **"ORDER" wordmark** fade + scale ile açılır (telefon boot hissi). Saf CSS keyframe.
- Scroll başlayınca boot ekranı Sahne 1'e (WhatsApp) **crossfade** eder — yüzey yerinde kalır, içi değişir.

## Canlı içerik ispatı — Sahne 1: WhatsApp randevu akışı
Bu slice'ın asıl smoke-test'i: "yaşayan içerik" gerçekten canlı mı?
- `ScreenSurface` içinde **temsili** (birebir klon DEĞİL, sadeleştirilmiş) WhatsApp benzeri sohbet; koyu, ORDER diline uygun, büyük okunur tipografi.
- **Mesaj baloncukları alttan yukarı tek tek kayarak girer**: typing göstergesi → mesaj pop → sonraki. Kısa CSS keyframe döngüsü, bölüm görününce başlar (native `view()` timeline tercih; JS'e gerek yok).
- Sol başlık: *"İşletmenizin en büyük yükünü üstleniyoruz: Randevu."*
- **Ortam ışığı bu sahnede kırmızıdan yeşile (`#4E8D6E`) morph eder** — köşe ışığı ve cam kenarı yeşile döner, "müşteri/mesajlaşma bağlamı" okunur. Sahne bitince kırmızıya döner.
- Durağan screenshot **değil** — telefon dikilmiyor, ekran nefes alıyor. Kanıt bu.

## Mobil düzen (baştan mimaride)
Sonradan yamamak yok; her bileşen breakpoint'iyle.
- **Tek sütun.** `ScreenSurface` üst ~%60'ta **sticky**, başlık alt ~%40'ta belirir.
- Aynı canlı içerik, aynı mekanik — yan yana yerine alt alta.
- Yüzey neredeyse **tam genişlik** (portrait UI + portrait ekran doğal oturur; mobilde "uygulamanın kendisi" gibi durur, daha inandırıcı).
- Lenis kapalı (native touch). Liquid glass sadeleşir.
- Pinli bölümler (ileride Sahne 3–4) mobilde daha **kısa** pinlenecek — şimdilik not.

## Performans bütçesi (KABUL KRİTERİ)
- **Lighthouse 100/100/100/100** (mobil + masaüstü).
- **LCP < 1.2s** — hero başlık veya boot yüzeyi LCP olur; hiçbir ağır asset LCP olamaz.
- **CLS = 0.**
- **Toplam JS < 30KB** (Lenis + minik glue).
- Animasyonlar **yalnızca `transform`/`opacity`**. Layout-tetikleyen (`top`/`left`/`width`/`height`/`margin`) animasyonu YASAK.
- Görsel (bu slice'ta minimal): **AVIF**, responsive `srcset`.
- Fontlar self-hosted subset variable, preload.

## Slop yasakları (net)
- Zemin siyah ama **derinlikli** (`#0A0A0B`); saf `#000` yalnız en dip boşluklar, düz `#000` tuval YOK.
- Jenerik mor-mavi gradient YOK. Accent yalnız **ortam ışığı** olarak kullanılır (köşe glow + kenar), alan doldurma/neon YOK.
- Aynı anda iki accent rengi sahnede YOK → her an tek ortam rengi.
- Stok telefon / bezel / çerçeve YOK.
- Emoji feature kartı YOK.
- Lineer/robotik hareket YOK → yumuşak ease-in-out.
- "Her şey ortalanmış" YOK → kasıtlı hiyerarşi, ritim, whitespace.
- Sıralı slide-show hissi YOK → yüzey sabit çapa, etrafı ve içi değişir.

## Git / güvenlik
- Yeni temiz klasörde `git init`. `.gitignore` düzgün (`node_modules`, `dist`, `.env*`).
- **Secret YOK, `.env` commit YOK.** Deploy sonraki adımda; şimdilik local dev + build.

## Smoke test (Cali tarayıcıda doğrulayacak)
1. `npm run dev` → hero açılır; başlık ihtişamlı, staggered girer; `ScreenSurface` boşlukta **yüzer** (gölge/glow doğru, düz dikdörtgen gibi durmuyor); boot **"ORDER"** yazar.
2. Scroll → boot Sahne 1'e crossfade; **WhatsApp baloncukları canlı akar** (typing → pop → sonraki). **Ortam ışığı kırmızıdan yeşile yumuşak morph eder**, sahne bitince kırmızıya döner — köşe glow + cam kenarı birlikte değişir.
3. Yüzey scroll boyunca **sabit çapa**; başlık + içerik değişir — gel-git eden blok yok.
4. Masaüstü: iki sütun + Lenis smooth wheel. Mobil: dikey sticky, native touch, akıcı, glass sadeleşmiş.
5. `prefers-reduced-motion`: animasyon durur, sayfa statik ve düzgün okunur.
6. Sistem teması dark↔light: kabuk uyumlu, **FOUC yok**, accent her iki temada okunur.
7. Lighthouse (mobil): 100'e yakın; JS bütçesi < 30KB.

## Bu slice'ın DIŞINDA (sonraki prompt'lar)
Sahne 2 (Randevular — içeride kayan uzun liste), Sahne 3 (9 sektör pinli döngü), Sahne 4 (rezervasyon wizard — muhtemelen küçük bir Preact/React island), Sahne 5 (çalışanlar/ayarlar crossfade), Sahne 6 (muhasebe + count-up), Sahne 7 (tatil doruğu + süzülen bildirim), Sahne 8 (kapanış + demo formu + idle döngü), çoklu-yüzey kademeli kompozisyon. Önce bu temel onaylanacak.
