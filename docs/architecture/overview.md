# Mimari Genel Bakış

## Teknoloji yığını

| Katman | Seçim | Not |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) | Varsayılan olarak Server Components; yalnızca etkileşimli parçalar Client Component |
| UI | React 19, TypeScript (strict + `noUncheckedIndexedAccess`) | |
| Stil | Tailwind CSS v4 (CSS-first `@theme`) + CSS Custom Properties | Animasyonlar saf CSS (transition/keyframes/`animation-timeline: view()`) |
| i18n | next-intl 4 | `en` (varsayılan) + `tr`, URL öneki her zaman (`/en`, `/tr`) |
| İkonlar | lucide-react | Marka ikonları (Steam, Discord, …) `ui/SocialIcon` içinde inline SVG |
| Fontlar | Space Grotesk + Inter (self-hosted woff2, OFL) | `src/styles/fonts.css`, `public/fonts` |

Ağır animasyon kütüphanesi, WebGL/Three.js, CSS-in-JS veya analitik/izleme betiği **yoktur**.

## Klasör yapısı

```
public/
  assets/{brand/{logos,symbols,intro},homepage/{hero,backgrounds,decorative},games/aetherion,studio,icons,social,placeholders}
  fonts/  favicon/
src/
  app/
    [locale]/{layout.tsx,page.tsx,not-found.tsx,[...rest]/page.tsx}
    {globals.css,not-found.tsx,robots.ts,sitemap.ts,icon.png,apple-icon.png}
  components/
    layout/{Header,Footer,Navigation,MobileMenu,StudioIntro}
    theme/{ThemeProvider,ThemeToggle}
    homepage/{Hero,FeaturedGames,StudioCulture,StudioManifesto}
    games/{GameCard,GameCarousel}
    seo/JsonLd
    ui/{Container,SectionLabel,Logo,SkipLink,SocialIcon}
  config/{site,navigation,social,seo,theme,intro}.config.ts
  data/{games,studio}.ts
  hooks/{useActiveSection,useBodyScrollLock,useScrolled}.ts
  i18n/{routing,config,navigation,request}.ts
  lib/{csp,seo,structured-data,utils}.ts
  styles/{tokens,fonts}.css
  types/game.ts
  proxy.ts            → CSP nonce + next-intl middleware (Next 16 "proxy")
messages/{en,tr}.json
scripts/process-assets.mjs  → asset üretimi + rapor
scripts/derive-logo-mask.mjs → logo kenar maskesi türetimi (`npm run assets:mask`)
docs/  tests/
```

## Sayfa akışı ve bileşen haritası

```
src/app/[locale]/layout.tsx   (html lang, data-theme, data-intro-active, font preload, metadata, StudioIntro, SkipLink, Header, main, Footer)
└─ page.tsx                   (JSON-LD + bölümler)
   ├─ Hero                    (server)  → tek parça onaylı hero görseli (arka plan) + okunabilirlik degradeleri + CTA'lar [id=home]
   ├─ FeaturedGames           (server)  → veriyi CarouselItem[]'e çevirir
   │   └─ GameCarousel        (client)  → üstte başlık + sağ üstte kontroller, altta yatay snap track, klavye, ResizeObserver [id=games]
   │       └─ GameCard        (client)  → büyük açılı kart (clip-path), açıklama, platform, durum etiketi, Steam linki yalnızca URL varsa
   ├─ StudioCulture           (server)  → 8 kültür ilkesi + değiştirilebilir görsel                [id=culture]
   └─ StudioManifesto         (server)  → Vizyon + Misyon (nav "Stüdyo" / #studio çapası)          [id=studio]
Footer (server)                                                                                   [id=contact]
```

**Client Component'ler yalnızca:** `ThemeProvider` (tema durumu), `ThemeToggle` (tema düğmesi),
`StudioIntro` (sinematik açılış katmanı — REV05),
`Logo` (hover/odak/tema değişiminde tek seferlik refleks tetikleyicisi, sekme gizliyken duraklatma),
`Header` (scroll durumu, aktif bölüm, mobil menü durumu), `LanguageSwitcher`, `MobileMenu`,
`GameCarousel`, `GameCard`. Diğer her şey Server Component'tir.

## Tasarım token'ları

`src/styles/tokens.css` içinde tanımlıdır ve Tailwind v4 `@theme` bloğu ile aynı isimlerle
yardımcı sınıflara bağlanır (`bg-background`, `text-primary`, `border-border`, `font-display`…).
Bileşenlerde sabit tema rengi kullanılmaz; tüm renkler bu token'lardan gelir (REV03).

| Token | Dark (`data-theme='dark'`; ada tabanı) | Light (`html[data-theme='light']` — varsayılan) |
| --- | --- | --- |
| `--color-background` | `#080A0D` | `#F0F1F3` |
| `--color-background-alt` | `#090B0F` | `#E8EAEE` |
| `--color-surface` | `#101318` | `#E5E7EB` |
| `--color-surface-elevated` | `#171B21` | `#FAFAFB` |
| `--color-primary` | `#E52330` | `#C91D2B` |
| `--color-primary-hover` | `#FF3945` | `#E52330` |
| `--color-text-primary` | `#F5F5F5` | `#14171C` |
| `--color-text-emphasis` | `#FFFFFF` | `#14171C` |
| `--color-text-secondary` | `#B0B4BD` | `#505762` |
| `--color-border` | `#292E36` | `#CDD1D8` |
| `--color-on-primary` | `#FFFFFF` | `#FFFFFF` |
| `--color-footer` | `#07090C` | `#15181E` (koyu marka yüzeyi) |
| `--color-header-scrolled` | `rgb(8 10 13 / .92)` | `rgb(240 241 243 / .92)` |
| `--color-control-bg` | `rgb(16 19 24 / .75)` | `rgb(250 250 251 / .92)` |
| `--color-on-media-muted` (görsel üstü) | `#C9CCD4` | `#C9CCD4` (dark ada) |
| `--color-scrollbar-thumb` / `-track` | `#292E36` / `#080A0D` | `#B6BCC7` / `#F0F1F3` |
| `--color-selection-bg` / `-fg` | `#E52330` / `#FFFFFF` | `#C91D2B` / `#FFFFFF` |

Light palet bir inversiyon değildir: açık gri zeminler, antrasit metin, koyulaştırılmış kırmızı ve
footer için koyu marka yüzeyi. `--color-btn-secondary-*`, `--color-primary-soft/-glow` gibi türetilmiş
yardımcılar her iki temada ayrı tanımlanır. Yardımcı token'lar (REV01): `--header-height` (`clamp(4.25rem, 1.5vw + 2.75rem, 5.5rem)`, <1024px `4rem`),
`--container-max: 2880px`, `--container-pad` (masaüstünde ~%6.4 yatay dış boşluk: 1920px'te 123px),
`--section-space`, `--hero-height: clamp(400px, 47vh, 760px)`, `--hero-frame` (header + hero),
`--card-slant`, `--card-height: clamp(240px, 17vw, 330px)` (<640px `clamp(300px, 82vw, 360px)`, 640–1023px `clamp(320px, 46vw, 330px)`), `--ease-out-expo`. Tipografi
`clamp()` ile akışkandır (H1: `clamp(2.5rem, 3.85vw, 6rem)`, 3 satır, sıkı satır aralığı 0.98).

İlk ekran bütçesi (16:9 masaüstü görsel hedefleri, REV06): header ≈ %7, hero ≈ %47, genişletilmiş
öne çıkan oyunlar ≈ %31–35. Stüdyo Prensipleri kaldırıldığı için kazanılan dikey alan oyun vitrinine
verilmiştir (1920×1080'de bölüm ≈ 540 px, kartlar ≈ 330 px). 2560×1440'te oyun vitrini ilk ekranda
tamamen görünür.

## Global tema sistemi (REV03; varsayılan tema REV04'te Light oldu)

Kapsam: tema altyapısı, tema değiştirici ve logo metalik refleks animasyonu. Onaylanan hero görseli,
kompozisyonu ve renk paletleri değiştirilmemiştir. **REV04:** ilk açılışta varsayılan tema
**Light Mode**'dur; kullanıcı isterse Dark'a geçebilir ve bu tercih kalıcıdır. Modüller ileride aynı
altyapıyı kullanır.

### Yapılandırma ve durum

- **`src/config/theme.config.ts`** — `THEMES = ['dark', 'light']`, `DEFAULT_THEME = 'light'` (REV04),
  `THEME_COOKIE_NAME = 'zeno-theme'` (1 yıl, `Path=/`, `SameSite=Lax`, HTTPS'te `Secure`),
  `THEME_STORAGE_KEY`, `THEME_TRANSITION_MS = 320`, `THEME_META_COLOR` (`#080A0D` / `#F0F1F3`),
  `parseTheme()` — yalnızca açıkça kayıtlı `dark` → Dark (önceki Dark tercihleri korunur); kayıtlı
  `light`, eksik veya geçersiz değer → `light`. İşletim sisteminin tema tercihi
  (`prefers-color-scheme`) hiçbir yerde okunmaz.
- **`<html data-theme="dark|light">`** — tema kök elemandaki tek veri özniteliğidir.
- **`ThemeProvider`** (`components/theme/ThemeProvider.tsx`, client) — `{ theme, hydrated, setTheme,
  toggleTheme }` context'i; `data-theme` ve `<meta name="theme-color">` senkronizasyonu; çerez +
  `localStorage` yazımı; `storage` olayıyla sekmeler arası senkron; tema değişiminde `<html>`e
  320 ms'lik `.theme-transition` sınıfı ekler.
- **`ThemeToggle`** (`components/theme/ThemeToggle.tsx`, client) — Lucide `Moon` / `Sun` ikonları
  250 ms opaklık + dönüşümle çapraz geçiş yapar; `aria-label` ve `title` aktif temaya göre
  `common.theme.switchToLight` / `switchToDark` (EN/TR) metnini kullanır; gerçek `<button>` olduğu
  için klavye ile çalışır, görünür odak halkası standarttır.
- **Yerleşim:** header'da sağ küme sırası **navigasyon → tema değiştirici → dil değiştirici**;
  tema düğmesi `size-9` (36 px, mobilde `size-10` 40 px) olduğundan header yüksekliği ve nav hizası
  değişmez. Mobil menüde dil satırının üstünde "Tema" satırı olarak da bulunur.

### SSR, kalıcılık ve ilk yükleme

- `[locale]/layout.tsx` (Server Component) `cookies()` ile `zeno-theme` çerezini okur,
  `parseTheme()` sonucunu `<html data-theme={theme}>` ve `<ThemeProvider initialTheme={theme}>`
  içine verir; `generateViewport()` aynı çerezden `<meta name="theme-color">` değerini
  (`THEME_META_COLOR[theme]`) üretir. İlk HTML boyaması doğru temayla gelir → **yanlış tema
  parlaması yoktur**; istemcide ilk render sunucuyla aynı durumdan başlar (hydration uyumlu).
  Çerez yoksa, `light` ise veya geçersizse **Light**'tır; yalnızca `zeno-theme=dark` çerezi Dark açar.
  Kök 404 (`src/app/not-found.tsx`) da `data-theme="light"` ile gelir.
- **Satır içi tema script'i yoktur** → nonce'lu CSP (`script-src 'self' 'nonce-…' 'strict-dynamic'`)
  hiç etkilenmez. Nonce'lu CSP zaten sayfaları dinamik SSR yaptığından statik üretim avantajı
  kaybedilmez.
- Tema tercihi yeniden yükleme, tarayıcı yeniden başlatma, dil değiştirme (aynı `<html>` üzerinde
  client-side geçiş) ve gelecekteki tüm sayfalarda korunur — tema kök layout'a aittir.

### Token katmanları ve dark adalar

- `@theme` bloğu Dark değerlerini varsayılan olarak yayınlar. Unlayered
  `:root, [data-surface='dark'], .site-header[data-over-hero='true']` bloğu Dark paletini, yayılan
  gölge metin rengini (`color-scheme: dark`) ve türetilmiş yardımcıları yeniden tanımlar.
- `html[data-theme='light']` (özgüllük 0,1,1) Light paletini kökte uygular.
- **Dark ada** (`data-surface="dark"`): hero bölümü, oyun kartları (`article.game-card`), Stüdyo
  Kültürü görsel çerçevesi ve footer. Bu alt ağaçlar her iki temada da Dark paletini ve görsel
  üstü metin renklerini (`--color-on-media-muted`) korur; oyun kapakları ve sanat görselleri
  yeniden renklendirilmez, üzerlerindeki yazı teması sayfadan bağımsızdır.
- **Header:** `data-over-hero="true"` iken (`!scrolled && !menuOpen`) içerikleri her iki temada da
  Dark paletle çizilir (şeffaf header koyu hero görselinin üzerindedir) ve logo açık tondadır.
  Light temada scroll edilince / mobil menü açılınca header açık zemine geçer, metinler antrasit
  olur ve logo `tone="dark"` (antrasit) varyantına geçer. Logo tonu global temadan değil **gerçek
  header yüzeyinden** seçilir (`Header.tsx`: `tone={theme === 'light' && !overHero ? 'dark' : 'light'}`):
  Light + koyu hero üzeri → `light`; Light + açık scrolled header → `dark`; Dark + hero üzeri →
  `light`; Dark + koyu scrolled header → `light` (REV04 §9).
- **Hero geçişi:** hero görseli, scrim'leri ve metin renkleri aynıdır; yalnızca alt zemin geçiş
  durağı `--color-hero-fade` sayfa temasına uyar (Dark `#080A0D`, Light `#F0F1F3`) → görselden
  açık bölümlere yumuşak geçiş; ters çevirme/desaturasyon/beyaz örtü/filtre yoktur.
- **Footer** iki temada da koyu marka yüzeyidir (`--color-footer`: Dark `#07090C`, Light
  `#15181E`); Light temada footer Dark ada olarak kendi açık metin rengini kullanır.

### Tema geçişi

- `.theme-transition` yalnızca `background-color, color, border-color, box-shadow,
  text-decoration-color` özelliklerini 320 ms `cubic-bezier(0.45, 0, 0.55, 1)` ile geçirir
  (`transition: all` yoktur); görsellere `filter` uygulanmaz. Geçiş sırasında yeniden yükleme,
  layout kayması, scroll sıçraması, carousel durumu sıfırlanması veya hero görselinin yeniden
  indirilmesi olmaz; header yüksekliği sabittir.
- `prefers-reduced-motion: reduce` → genel kural tüm geçiş/animasyonları 0,01 ms'e indirir.

### Logo animasyonu — Premium Metallic Specular Reflection (REV04)

REV03'teki tek katmanlı Light Sweep (`.brand-logo::before/::after`, `logo-sweep-loop/once`) tamamen
kaldırılmıştır. Yeni animasyon, orijinal logonun alfa kanalından türetilen **beş katmanlı metalik
refleks** mimarisidir (`ui/Logo.tsx` + `globals.css` `.brand-logo*`).

- **Kaynak ve geometri:** mevcut `public/assets/brand/logos/zeno-logo-white.png` (960×246) yalnızca
  alfa maskesi olarak kullanılır (`mask-image` + `-webkit-mask-image`); Layer 01 taban glif rengi
  `background-color: var(--logo-glyph)` ile verilir. Logo yeniden çizilmez, tipografi/geometri/oran,
  konum ve ölçek değişmez; `next/image` yoktur.
- **Tek türetilmiş asset:** `public/assets/brand/logos/zeno-logo-edge-mask.png` (960×246, palet PNG,
  ~15.7 KB, `npm run assets:mask` → `scripts/derive-logo-mask.mjs`). Orijinal alfanın chamfer mesafe
  dönüşümüyle yalnızca glif kenarlarında kalan ince bir banttır (kaynak pikselde 9 px, ekranda
  ≈1.6 px); pikseller orijinal geometriyle hizalıdır. Başka yeni görsel/istek yoktur.
- **Katmanlar (hepsi `.brand-logo` maskesinin içinde, çocuk `<span>`'ler — logo dışına ışık taşmaz):**
  - **01 Base Logo** — orijinal glif, temaya uygun renk, her zaman okunur.
  - **02 Broad Metallic Reflection** (`.brand-logo__layer--broad`) — geniş, yumuşak, düşük yoğunluklu
    metalik gövde; ana refleksin önünde hafif ön aydınlatma (gradyan merkezi %48).
  - **03 Specular Highlight** (`.brand-logo__layer--spec`) — dar, kontrollü parlak platin çekirdek
    (merkez %50), geniş katmanla aynı ışık kaynağından senkron.
  - **04 Geometric Edge Reflection** (`.brand-logo__layer--edge`) — yalnızca Z bölgesinde; türetilmiş
    kenar maskesiyle sınırlı, ışık kenarlardan geçerken parlayan ince çizgi (merkez %53). Logonun
    tamamını çevreleyen kesintisiz bir kontur oluşturmaz.
  - **05 Reflection Falloff** — keyframe içindeki opaklık zarfı: yumuşak açılış → tepe → doğal sönüm,
    ani kesilme yok; geçiş bitince logo orijinal statik hâline döner.
- **Bölgesel tepki:** bölgeler orijinal eserdeki şeffaf boşluklara denk gelen piksel-hassas
  `clip-path: inset(...)` dikdörtgenleriyle ayrılır (kaynak sütun 282–325 → x %31.25; satır 153–179 →
  y %67.5): `.brand-logo__fx--z` (Z — tam güç: geniş + çekirdek + kenar), `.brand-logo__fx--zeno`
  (ZENO — dengeli, ≈0.66 / 0.55), `.brand-logo__fx--inter` (INTERACTIVE — en düşük doz ≈0.40 / 0.30,
  küçük harf okunurluğu için). Üç bölge de aynı 30° huzme geometrisini, paletini ve saatini kullanır.
- **Tonlar (gerçek yüzeye göre, §7–§9):** `tone="light"` (beyaz glif, koyu yüzey: Dark tema, hero
  üzeri, footer) → soğuk çelik gölgeleme + platin çekirdek; `tone="dark"` (antrasit glif `#14171C`,
  Light temada açık header zemini) → gümüş gövde + kontrollü platin çekirdek; logo geçiş sırasında
  tamamen beyaza dönmez, kontrast korunur. Renkler `data-tone` üzerinden CSS değişkenleriyle gelir.
- **Zamanlama (§10):** ilk geçiş açılıştan **1.2 s** sonra; tek geçiş **2.4 s**; otomatik tekrar
  **15 s** döngü (geçiş döngünün ilk %16'sıdır: `cycle% = pass% × 0.16`). Aşamalar: %0–15 ışık
  yaklaşır, %15–40 Z metalik refleksi, %40–75 ışık ZENO'dan geçer, %75–90 INTERACTIVE üzerinde
  kontrollü son refleks, %90–100 doğal sönüm. Huzmeler döngü/tek seferlik anahtar kareleriyle
  (`logo-reflection-{z,zeno,inter}-{loop,once}`) yalnızca `transform` + `opacity` oynatır.
- **Tetikleme:** otomatik döngü (`animation: logo-reflection-*-loop 15s linear 1.2s infinite`);
  hover (`pointerenter`, dokunmatik hariç), klavye odağı (`focus`) ve tema değişimi `data-sweep="true"`
  ile tek seferlik geçişi (`logo-reflection-*-once 2.4s linear both`) başlatır — tek seferlik
  animasyon döngünün yerine geçer, üstüne binmez; aktifken gelen yeni tetikleyici yalnızca süreyi
  uzatır. `Logo` bileşeni `REFLECTION_ONCE_MS = 2400` sonunda `data-sweep`'i kaldırır.
- **Performans ve erişilebilirlik:** tamamı CSS'tir; JS yalnızca `visibilitychange` dinleyicisi
  (sekme gizliyken `data-paused="true"` → `.brand-logo__layer::before` duraklar), 2.4 s'lik tek
  zamanlayıcı ve tema değişimi efektidir. `prefers-reduced-motion: reduce` altında
  `.brand-logo__layer::before` tamamen kapatılır (statik logo). Header yüksekliği, logo konumu/ölçeği
  değişmez; logo linki ve klavye erişilebilirliği (`role="img"` + `aria-label`, dekoratif katmanlar
  `aria-hidden`) korunur.
- Yeni sayfa modülleri aynı `Logo`, `ThemeToggle` ve `ThemeProvider` bileşenlerini kullanır.

## Sinematik açılış — `StudioIntro` (REV05)

Tek kaynak: `src/config/intro.config.ts` (`enabled`, `videoSources`, `playbackPolicy`, `muted`,
`skippable`, `transitionDuration`, `maxPlaybackDuration`, `loadingTimeout`, `assetVersion`).
Bileşen: `src/components/layout/StudioIntro/{StudioIntro.tsx,StudioIntro.module.css,index.ts}`.
Davranış değişikliği (kapatma, her yüklemede oynatma, yeni video) yalnızca config + asset ile yapılır.

- **Akış:** Ana sayfa normal SSR ile üretilir (H1, metadata, JSON-LD değişmez). Yeni oturumda
  `[locale]/layout.tsx` `resolveIntroActive()` + oturum çerezini (`zeno-intro-seen`) sunucuda
  okur; intro katmanı `<html data-intro-active="true">` ile birlikte ilk boyamada hazır gelir ve
  video (sessiz, `playsInline`, döngüsüz, kontroller gizli) otomatik oynar. Header, hero görseli ve
  ana sayfanın geri kalanı arka planda paralel yüklenmeye devam eder; intro bitene kadar ana sayfa
  bekletilmez. Video `ended` olunca (veya güvenlik zaman aşımında) katman `transitionDuration`
  (500 ms) ease-out opacity ile söner; süre sonunda bileşen DOM'dan kaldırılır, video kaynağı
  serbest bırakılır, oturum işaretlenir.
- **Oturum yönetimi (SSR + hydration uyumlu):** İşaret hem `sessionStorage` (`zeno-intro-seen`)
  hem de süresiz (oturumluk, `Max-Age` yok) birinci taraf çerezde tutulur. Aynı oturumdaki sayfa
  yenilemelerinde sunucu intro markup'ını hiç üretmez → siyah parlama yok, video isteği yok.
  Dil değişimi, tema değişimi, site içi gezinme ve gelecekteki modüller introyu tekrar göstermez
  (`once-per-session`). `every-page-load` her tam sayfa yüklemesinde gösterir; `disabled` /
  `enabled: false` hiçbir şey render etmez. İstemci ayrıca `sessionStorage` işaretini kontrol eder
  (çerez temizlenmişse aynı sekmede tekrar oynamaz).
- **Atla (görünür buton yok — REV05 ek maddesi):** Intro ekranında yalnızca video görünür; buton,
  ikon, açıklama, ilerleme çubuğu veya yükleme göstergesi yoktur. Atlamak için: `ESC`, görünmez
  tam ekran `<button>` yüzeyi (fare tıklaması, mobil dokunma, klavyede Enter/Space; yerelleştirilmiş
  `aria-label`), otomatik odak ve `Tab` tuzağı ile arka plana odak sızması engellenir. Atlama
  videoyu anında durdurur ve aynı 500 ms geçişi başlatır.
- **Hata / güvenli geri dönüş:** dosya yok / codec desteklenmiyor / ağ hatası / otomatik oynatma
  engellendi (reddedilen `play()`) / başlangıç yükleme zaman aşımı (1.5 s) / bağımsız güvenlik
  zaman aşımı (`maxPlaybackDuration` = 8 s — kaynak video 7.533 s olduğu için kullanıcı kararıyla
  7 s yerine 8 s; doğal `ended` olayından bağımsız çalışır) → intro otomatik kapanır; ziyaretçi
  asla siyah ekranda kalmaz. `prefers-reduced-motion: reduce` (CSS ile ilk boyamada gizli + istemci
  anında çıkar) ve Data Saver (`navigator.connection.saveData`) intro'yu atlar.
- **Yerleşim:** `position: fixed; z-index: 200` siyah katman (header z-50, skip-link z-100);
  video `width/height: 100%` + `object-fit: cover` ile 16:9 oranı korunarak tüm ekranı tam
  kaplar (letterbox/kenar boşluğu yok; 16:9 olmayan ekranlarda kenarlardan eşit kırpılır,
  gerilmez); mobil/tablet ve yön değişiminde bozulmaz. Light/Dark filtresi yoktur — video her iki
  temada da orijinal koyu sinematik görünümünü korur. Katman `width: 100vw; height: 100dvh` ile
  masaüstünde kaydırma çubuğu oluğunu da kapsar; `html[data-intro-active='true']` SSR'den itibaren
  kaydırmayı kilitler ve `scrollbar-gutter: stable` ile genişlik korunur (layout shift yok).
- **Header logosu ile eşgüdüm:** REV04 metalik refleks animasyonu değiştirilmemiştir. Intro
  aktifken `html[data-intro-active='true']` CSS kuralı `.brand-logo__layer::before` animasyonlarını
  başlangıç gecikmesinin (1.2 s) başında duraklatır — video arkasında refleks çalışmaz. Intro
  kapanıp öznitelik kaldırıldığında animasyon normal 1.2 s başlangıç zamanlamasıyla devam eder.
- **CSP / SEO:** Satır içi script yoktur; `media-src 'self'` aynı origin videosunu kapsar; nonce
  CSP aynen korunur. İntro ayrı rota değildir, yönlendirme yapmaz, arama motorlarına farklı içerik
  sunmaz; ana sayfa HTML/H1/metadata/JSON-LD çıktısı değişmez. Tarayıcı yalnızca desteklediği ilk
  formatı indirir (WebM/VP9; yoksa MP4/H.264 — asla ikisi birlikte). Video kaynağı: 2K 60 fps
  final (`Zeno_Interactive_Intro_2K60_FINAL.mp4`, 2560×1440); yeniden değiştirme prosedürü
  `docs/asset-manifest.md` içindedir.

## Oyun vitrini — veri modeli

Tek kaynak: `src/data/games.ts` (`Game` arayüzü `src/types/game.ts`).

- `getVisibleGames()` → `visible: true` olanlar, `sortOrder`'a göre sıralı.
- `FeaturedGames`, her oyunu `GameCardView`'e çevirir (çeviriler `messages/*.json` →
  `games.items.<descriptionKey>.description` ve `games.status.<status>`).
- `siteConfig.games.showUpcomingCard` açıkken sona nötr "Yeni dünyalar yolda" kartı eklenir
  (`UpcomingCardView`, uydurma oyun adı içermez).
- **Yeni oyun eklemek için:** `src/data/games.ts`'e kayıt + `messages/en.json` ve
  `messages/tr.json` içine `games.items.<key>.description` + kapak dosyası. Bileşen değişmez.
- **Steam linki:** `steamUrl` yalnızca doğrulanmış bir mağaza sayfası için doldurulur; boşken
  kartta satın alma/oyna butonu görünmez, yalnızca durum etiketi görünür.

Carousel davranışı: tek `flex` + `scroll-snap` şeridi; kartlar `flex-basis: 0` + `min-width` ile
az oyunda satırı doldurur, çoğaldığında taşar. `ResizeObserver` ile `scrollWidth > clientWidth`
ölçülür; taşma yoksa oklar ve noktalar **hiç render edilmez**. Klavye: odaklanabilir `region`
üzerinde `←/→/Home/End`; mobilde yerel dokunmatik kaydırma; `prefers-reduced-motion` → `auto` kaydırma.

### Oyun vitrini yerleşimi ve kart tasarımı (REV06)

- **Bölüm yapısı:** sol başlık sütunu kaldırıldı. Üstte kırmızı `SectionLabel` + güçlü `h2`
  (`games.heading`) + kısa açıklama; carousel okları/noktaları yalnızca taşmada sağ üstte. Altında
  tam genişlikte kart sırası (`gap` 20 px mobil / 24 px masaüstü). Bölüm zemini `bg-background-alt`
  (Light açık gri, Dark antrasit-siyah); kartlar her iki temada koyu `data-surface="dark"` adasıdır,
  kapak renklerine filtre uygulanmaz.
- **Boyut hedefleri (1920×1080):** bölüm ≈ 480–550 px, kart yüksekliği `--card-height`
  `clamp(240px, 17vw, 330px)` (≈ 330 px); mobilde (<640 px) `clamp(300px, 82vw, 360px)`, tablette
  (640–1023 px) `clamp(320px, 46vw, 330px)` — içerik (başlık, açıklama, platform, durum etiketi)
  kart yüksekliğine sığar ve geometrik kesim tarafından kırpılmaz.
- **Kart oranları:** `flex-grow` ağırlıkları featured **2.5**, normal oyun **1.4**, yaklaşan kart
  **1.7** (Aetherion ≈ %60 / yaklaşan ≈ %40). `min-width` tabanları (masaüstü 520 / 320 / 300 px)
  kartların sınırsız küçülmesini engeller; 4–5 oyuna kadar satıra sığar, daha fazlasında carousel
  taşar. 1 oyun (tek başına satırı doldurur), 2, 3, 4+ oyun desteği aynı bileşenle çalışır.
- **Kart içeriği:** geniş kapak görseli, güçlü başlık (featured `clamp(1.5rem, 2.9vw, 3rem)`),
  kısa açıklama (tüm oyunlarda, `line-clamp`/üç nokta ile kısaltılmaz), görünür platform etiketi
  (ikon + metin), geliştirme durumu etiketi ve `steamUrl` varsa resmi Steam butonu. Yaklaşan
  kartı sade marka alanıdır (Sparkles ikonu, başlık, açıklama, "Zeno Interactive").
- **Güvenli iç boşluk:** `.game-card__content` yatay dolguyu `calc(var(--card-slant) + clamp(...))`
  (dikey `clamp(0.875rem, 1.4vw, 1.5rem)`) kadar artırır; metin/ikon/durum etiketi eğimli
  kenarlara yapışmaz, kırpılmaz (320–1920 px arası tüm hedef genişliklerde doğrulanır); metin
  eğilmez (yalnızca `clip-path` maskeleme vardır).
- **Hover (250–400 ms):** dış geometri ve konum sabittir (`translateY`/döndürme/parallax yok).
  Kapak `scale(1.045)` (360 ms), ince marka kırmızısı kenarlık `::before` opaklık geçişiyle
  (`--card-motion: 320ms`) güçlenir; aşırı glow/neon yoktur. `prefers-reduced-motion`'da
  geçiş ve zoom kapanır.
- **Resmi Steam kapsülü (REV07, kompozisyon REV07-R1):** `coverLayout: 'capsule'` işaretli
  oyunlarda kapak, kendi logosunu taşıyan resmi anahtar görseldir (`aetherion-main-capsule-2k.webp`,
  2560×1467, 1232/706 oranı). Kart iki ayrı panel değil, tek bütünleşik vitrindir: aynı asset'ten
  türeyen iki katman kullanılır — (1) `.game-card__capsule-backdrop`: görselin `object-fit: cover`
  ve hafif blur (`12px`, ≥1024 px'te `16px`) ile büyütülmüş hâli kartın her geometrik kenarına
  taşan atmosfer uzantısıdır (yeni görsel üretilmez); (2) `.game-card__capsule-media`: orijinal
  kapsül `aspect-ratio: 1232 / 706` ile esnetilmeden/kırpılmadan durur, sol kenarı (ve mobil/orta
  masaüstünde üst/alt kenarları) maskeyle uzantıya yumuşakça karışır — görünür birleşim çizgisi
  yoktur. Görsel Light/Dark'ta özgün renkleriyle kalır (renk filtresi yok). Yerleşim: <1024 px'te
  kartın üstünde tam genişlikte (en fazla 440 px); 1024–1439 px'te %70 yükseklikte sağ üstte;
  ≥1440 px'te tam yükseklikte sağ kenarda. Gölge katmanı opak siyah değildir: ≥1024 px'te soldan
  sağa kontrollü şeffaf gradyan (`%65 → %25'te %35 → ortada %10 → sağda %0`), <1024 px'te alta
  doğru derinleşen gradyan. Açıklama sol altta, altında kompakt tek satırlık meta şeridi (PC
  platformu + kısaltılmış "Geliştirme Aşamasında" rozeti) yer alır; ≥1024 px'te metin sütunu
  `calc(100% - kart yüksekliği × oran - boşluk)` ile kapsülün dışında kalır, mobil/tablette logo
  bölgesiyle çakışmaz. Kapsül logosu HTML başlığıyla tekrarlanmadığı için başlık `sr-only` olarak
  erişilebilirlik/SEO için kalır. Hover zoom kapsülde `scale(1.02)`, uzantı katmanında
  `scale(1.05)`'tir; `prefers-reduced-motion`'da kapanır.

## Yönlendirme

`src/config/navigation.config.ts`:

- `type: 'section'` → `/<locale>#<id>` (ana sayfa bölümüne yumuşak kaydırma; `scroll-padding-top`
  sabit header yüksekliğini telafi eder).
- `type: 'page'` → gelecekteki modül rotası. `enabled: false` iken **pasif** `<span aria-disabled>`
  olarak render edilir (Blog) — kullanıcı asla 404'e gönderilmez. Modül hazır olduğunda yalnızca
  `enabled: true` yapılır; link `/<locale>/blog` olur.
- Aktif bölüm göstergesi: `useActiveSection` (IntersectionObserver + sayfa sonunda son bölüm).
  REV06: `manifesto` kimliği kaldırıldı; Vizyon & Misyon bölümü `id="studio"` taşır ve
  gezinme göstergesinde doğrudan "Stüdyo" Maddesiyle eşleşir. `observedSectionIds`:
  `home, games, culture, studio, contact`.

## i18n

- `src/i18n/routing.ts` — `locales: ['en', 'tr']`, `defaultLocale: 'en'`, `localePrefix: 'always'`.
- Gelecekteki diller (`de, fr, es, pt, pl, ja, ko, ru, zh-CN, zh-TW`) yalnızca altyapı olarak
  planlanmıştır; eklemek için `routing.ts` + `src/i18n/config.ts` (`localeMeta`) + yeni
  `messages/<locale>.json` yeterlidir.
- Tüm arayüz metinleri `messages/en.json` ve `messages/tr.json` içindedir; bileşenlerde sabit metin yoktur.
- `LanguageSwitcher` bulunulan sayfayı ve `#hash` bölümünü korur (`router.push(path + location.hash, { locale })`).
- `html lang`, `og:locale`, `hreflang` aktif dile göre üretilir.

## Animasyon ilkeleri

| Efekt | Uygulama | Not |
| --- | --- | --- |
| Hero yazı girişi | `hero-rise` keyframes + `--rise-delay` | ~0.75 s, kademeli (REV02: korunur) |
| Hero görseli | **Animasyon yok — statik** | Z, şövalye, şelaleler, yapraklar hareket etmez; parallax/glow/parçacık/maske animasyonu yok |
| Kart hover | `translateY(-5px)` + görsel `scale(1.05)` + kenarlık | Yalnızca `hover: hover` |
| Buton renk geçişi | CSS transition | |
| Scroll reveal | `@supports (animation-timeline: view())` + `.reveal` | JS yok; desteklemeyen tarayıcıda içerik görünür |
| Carousel geçişi | `scroll-snap` + `scrollTo` | Reduced-motion'da `auto` |
| Tema geçişi | `html.theme-transition` 320 ms | Yalnızca renk/border/shadow; reload, layout shift, scroll sıçraması yok (REV03) |
| Tema ikonu | `theme-toggle__icon` 250 ms opacity + transform | Moon ↔ Sun (REV03) |
| Logo metalik refleksi | `.brand-logo__layer::before` — bölge başına `logo-reflection-{z,zeno,inter}-{loop,once}` | 5 katmanlı metalik refleks (geniş + çekirdek + Z kenar maskesi); açılıştan 1.2 s sonra 2.4 s geçiş, 15 s döngü; hover/odak/tema değişimi tek seferlik (üst üste binmez); sekme gizliyken duraklar; reduced-motion'da kapalı (REV04) |
| Sinematik açılış (intro) | `StudioIntro` — tek seferlik `<video>` (otomatik, sessiz, döngüsüz) + 500 ms opacity fade-out (`--intro-fade`) | Varsayılan olarak oturumda bir kez; `ended` veya bağımsız 8 s güvenlik zaman aşımı; ESC / tıklama / dokunma ile atlanabilir (görünür buton yok); reduced-motion ve Data Saver'da otomatik atlanır (REV05) |

`prefers-reduced-motion: reduce` → tüm animasyon/geçişler ve yumuşak kaydırma kapatılır;
sinematik intro otomatik atlanır;
`.hero-rise` ve `.reveal` için `animation: none` uygulanır (içerik anında son hâlinde görünür);
`.brand-logo__layer::before` tamamen kapatılır (logo statik kalır).

## Responsive kırılımlar

Test hedefleri: 3840, 2560, 1920 (3xl), 1440, 1366, 1024, 768, 430, 390, 360 px. Ana eşikler:
`sm 640` (oyun kartları yan yana), `lg 1024` (header masaüstü nav, geniş oyun vitrini), `xl 1280`, `3xl 1920`.
Hero yan düzeni ayrıca **`min-aspect-ratio: 5/4`** koşuluna bağlıdır: `@media (min-width: 1024px) and
(min-aspect-ratio: 5/4)`. Dikey/yüksek tabletlerde (ör. 1024×1366) ve mobilde hero görseli metnin
altına tam 16:9 blok olarak geçer, nav hamburger + tam yükseklik
panel olur; oyun vitrini başlığı üstte kalır, kartlar mobil/tablette yatay kaydırmalı ve
dokunmatik swipe desteklidir. Masaüstü oranları mobilde zorlanmaz. `body { overflow-x: clip }` +
`container-zeno`. Header/nav/hero/games/culture/studio aynı `container-zeno` hizasını paylaşır;
ultra-wide'da içerik `--container-max` ile sınırlanır.

## Asset hattı

`scripts/process-assets.mjs` (sharp): kaynak dosyalardan web sürümlerini üretir, favicon/OG
görsellerini oluşturur ve `docs/asset-manifest.generated.md` raporunu yazar. Kaynaklar
`docs/references/source-assets/` altında arşivlenir; `/public` içine orijinaller kopyalanmaz.
`next.config.ts` görselleri yalnızca yerel dosyalardan optimize eder (AVIF/WebP).

REV02 asset hattı:

- **Hero görseli (onaylı final)** — `heroArtwork()` değiştirilmemiş orijinali
  (`public/assets/homepage/hero/hero-zeno-original.png`, 1672×941) Lanczos3 (≈1,53×) + hafif unsharp
  ile 2560×1440'e yükseltip WebP'ye (q90) kodlar → `hero-zeno-2k.webp`. Yeniden çizim, renk/perspektif/
  kompozisyon değişikliği yoktur. Eski prosedürel sahne (`hero-artwork.webp`, `scripts/lib/hero-scene.mjs`)
  ve Z maske/kenar dosyaları kaldırıldı.
- **Magic Card: Aetherion kapsülü (REV07)** — `aetherionCapsule()` kullanıcının sağladığı resmi
  Steam ana kapsülünün değiştirilmemiş orijinalini
  (`public/assets/games/aetherion/aetherion-main-capsule-original.png`, 1232×706) Lanczos3 (≈2,08×)
  + hafif unsharp ile 2560×1467'ye yükseltip WebP'ye (q90) kodlar →
  `aetherion-main-capsule-2k.webp`. Yeniden çizim, logo/renk/kompozisyon değişikliği ve 4K yoktur;
  eski placeholder `cover.webp` kaldırıldı.
- **Nötr yedek kapak / kültür görseli** — SVG kompozisyonlar doğal 2560×1440 / 2000×2400 olarak
  rasterize edilir (placeholder).
- **Sinematik intro videosu (REV05):** kullanıcının sağladığı 2K 60 fps final
  `ZENO-INTRO_2K60/Zeno_Interactive_Intro_2K60_FINAL.mp4` (2560×1440, 60 fps, H.264 High L5.1 +
  AAC, 7.533 s) orijinali değiştirilmeden web sürümlerine dönüştürüldü:
  `public/assets/brand/intro/zeno-intro.mp4` (video bit akışı kopyalanarak, ses çıkarılarak,
  `+faststart`) ve `zeno-intro.webm` (VP9, CRF 28, sesisz, SSIM ≈ 0.994 — belirgin boyut
  avantajı). Ayrıntı ve yeniden değiştirme prosedürü: `docs/asset-manifest.md`.
- **Çözünürlük standardı** (kalıcı): hero 2560×1440, oyun kapakları ≥2560 px genişlik, stüdyo ve
  arka plan görselleri 2K; 4K üretim/upscale yok; mobil cihazlara 4K gönderilmez. Ayrıntı:
  `docs/asset-manifest.md`.

### Hero kompozisyonu — tek parça onaylı görsel (REV02)

Katman mimarisi (`Hero.tsx` + `globals.css` `.hero-*`, `tokens.css` `--hero-*`):

1. Koyu taban (`--color-background`)
2. **Hero arka plan görseli** — onaylı `hero-zeno-2k.webp`, `.hero-stage` içinde `.hero-art-frame`
   altında **tek** `next/image` (`fill`, `priority`,
   `sizes="(min-width: 1024px) and (min-aspect-ratio: 5/4) 68vw, 100vw"`, lazy loading yok, ikinci
   kopya yok). Z geometrisi, kale, şelaleler, şövalye ve kızıl yapraklar görselin kendisindedir;
   **üzerine ikinci Z, maske, clip-path, SVG veya dekoratif katman eklenmez.**
3. Okunabilirlik degradeleri (`.hero-scrim`) — yalnızca görselin üzerinde, yazının altında:
   masaüstünde solda metin tarafı (%43'te sıfırlanır, Z'nin başladığı yerin solunda biter), üstte
   ince header geçişi, altta ince bölüm geçişi. Sağ taraf (kale/şelale/şövalye) karartılmaz.
4. Gerçek HTML etiket/başlık/açıklama/butonlar (`Container`, `z-10`; `messages/*.json`)

Yerleşim kuralları:

- **Masaüstü (`min-width: 1024px` ve `min-aspect-ratio: 5/4`):** `.hero-stage` hero bölümünü
  kaplar (sticky/transparent header'ın arkasına da uzanır). `.hero-art-frame` sağa yaslıdır
  (`inset: 0 0 0 auto`), genişliği `--hero-art-width: min(68vw, var(--hero-frame) * 2.22)` —
  dikey kırpma en fazla %20, böylece büyük Z'nin üst/alt sınırları ve şövalye her zaman görünür.
  `object-position: var(--hero-focus-desktop)` (`site.config.ts`: `100% 46%`) → sağ kenar
  hizalı; dar masaüstü genişliklerinde yalnızca görselin kendi karanlık sol bölgesi kırpılır.
  Çerçevenin sol kenarı bir `mask-image` gradyanıyla sayfa zeminine yumuşakça karışır.
  1920×1080 hedefi: metin %6–37, Z %49–80, kale %73–87, şövalye %83–93.
- **Mobil / dikey-yüksek tablet (< 1024px veya aspect < 5/4):** metin koyu zeminde üstte,
  `.hero-stage` normal akışta tam genişlik 16:9 blok olarak altta → görselin tamamı kırpılmadan
  görünür (`object-position: var(--hero-focus-mobile)`); yalnızca üst/alt ince zemin geçişi vardır.
- `overflow-hidden` + `aspect-ratio` / `inset` sabitleri sayesinde görsel yüklenirken layout shift
  olmaz; yatay taşma yoktur (ölçülen `scrollWidth === innerWidth`).

Hero görseli değiştiğinde yalnızca dosya + `siteConfig.images.hero.focalPoint` (ve gerekirse
`--hero-art-width`) ayarlanır.

## Kalite komutları

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu (`http://localhost:3000`) |
| `npm run build` / `npm start` | Production build / sunucu (`output: 'standalone'`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (flat config, next core-web-vitals + TS) |
| `npm run format` / `format:check` | Prettier (tailwind sınıf sıralaması dahil) |
| `npm run assets` | Asset üretimi + manifest raporu |
| `npm test` | `node --test tests/` — veri ve çeviri tutarlılık kontrolleri |

## Gelecek modüller için hazırlık

- Yeni sayfa modülleri (oyun detay, blog, basın, iletişim, kariyer…) `src/app/[locale]/<segment>/page.tsx`
  olarak eklenir; `buildPageMetadata()` (canonical/hreflang/OG) hazırdır.
- Navigasyon ve footer linkleri config'ten gelir (`navigationConfig`, `legalLinksConfig`).
- `siteConfig.games.showUpcomingCard` yerine gerçek projeler eklendikçe kartlar otomatik çoğalır.
- CMS/DB yoktur; içerik dosya tabanlıdır (data + messages).
