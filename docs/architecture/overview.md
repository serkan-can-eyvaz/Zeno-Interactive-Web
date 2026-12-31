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
  assets/{brand/{logos,symbols},homepage/{hero,backgrounds,decorative},games/aetherion,studio,icons,social,placeholders}
  fonts/  favicon/
src/
  app/
    [locale]/{layout.tsx,page.tsx,not-found.tsx,[...rest]/page.tsx}
    {globals.css,not-found.tsx,robots.ts,sitemap.ts,icon.png,apple-icon.png}
  components/
    layout/{Header,Footer,Navigation,MobileMenu}
    homepage/{Hero,FeaturedGames,StudioPrinciples,StudioCulture,StudioManifesto}
    games/{GameCard,GameCarousel}
    seo/JsonLd
    ui/{Container,SectionLabel,Logo,SkipLink,SocialIcon}
  config/{site,navigation,social,seo}.config.ts
  data/{games,studio}.ts
  hooks/{useActiveSection,useBodyScrollLock,useScrolled}.ts
  i18n/{routing,config,navigation,request}.ts
  lib/{csp,seo,structured-data,utils}.ts
  styles/{tokens,fonts}.css
  types/game.ts
  proxy.ts            → CSP nonce + next-intl middleware (Next 16 "proxy")
messages/{en,tr}.json
scripts/process-assets.mjs  → asset üretimi + rapor
docs/  tests/
```

## Sayfa akışı ve bileşen haritası

```
src/app/[locale]/layout.tsx   (html lang, font preload, metadata, SkipLink, Header, main, Footer)
└─ page.tsx                   (JSON-LD + bölümler)
   ├─ Hero                    (server)  → hero görseli + orijinal Z mark katmanı + CTA'lar   [id=home]
   ├─ FeaturedGames           (server)  → veriyi CarouselItem[]'e çevirir
   │   └─ GameCarousel        (client)  → yatay snap track, oklar/noktalar, klavye, ResizeObserver [id=games]
   │       └─ GameCard        (client)  → açılı kart (clip-path), durum etiketi, Steam linki yalnızca URL varsa
   ├─ StudioPrinciples        (server)  → 4 ilke, kırmızı çizgi ikonlar                            [id=studio]
   ├─ StudioCulture           (server)  → 8 kültür ilkesi + değiştirilebilir görsel                [id=culture]
   └─ StudioManifesto         (server)  → Vizyon + Misyon                                          [id=manifesto]
Footer (server)                                                                                   [id=contact]
```

**Client Component'ler yalnızca:** `Header` (scroll durumu, aktif bölüm, mobil menü durumu),
`LanguageSwitcher`, `MobileMenu`, `GameCarousel`, `GameCard`. Diğer her şey Server Component'tir.

## Tasarım token'ları

`src/styles/tokens.css` içinde tanımlıdır ve Tailwind v4 `@theme` bloğu ile aynı isimlerle
yardımcı sınıflara bağlanır (`bg-background`, `text-primary`, `border-border`, `font-display`…):

| Token | Değer |
| --- | --- |
| `--color-background` | `#080A0D` |
| `--color-surface` | `#101318` |
| `--color-surface-elevated` | `#171B21` |
| `--color-primary` | `#E52330` |
| `--color-primary-hover` | `#FF3945` |
| `--color-text-primary` | `#F5F5F5` |
| `--color-text-secondary` | `#B0B4BD` |
| `--color-border` | `#292E36` |

Ek yardımcı token'lar: `--header-height` (`5.25rem`, mobilde `4.5rem`), `--section-space`,
`--container-max: 1472px`, `--card-slant`, `--card-height`, `--ease-out-expo`. Tipografi
`clamp()` ile akışkandır (H1: `clamp(2.5rem, 5.3vw, 5rem)`).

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

## Yönlendirme

`src/config/navigation.config.ts`:

- `type: 'section'` → `/<locale>#<id>` (ana sayfa bölümüne yumuşak kaydırma; `scroll-padding-top`
  sabit header yüksekliğini telafi eder).
- `type: 'page'` → gelecekteki modül rotası. `enabled: false` iken **pasif** `<span aria-disabled>`
  olarak render edilir (Blog) — kullanıcı asla 404'e gönderilmez. Modül hazır olduğunda yalnızca
  `enabled: true` yapılır; link `/<locale>/blog` olur.
- Aktif bölüm göstergesi: `useActiveSection` (IntersectionObserver + sayfa sonunda son bölüm).
  `manifesto` bölümü gezinme göstergesinde "Kültürümüz" altında sayılır.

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
| Hero yazı girişi | `hero-rise` keyframes + `--rise-delay` | ~0.75 s, kademeli |
| Z geometrisi ışık taraması | `.hero-mark-sweep` mask + gradient, 8 s döngü | Kontrollü, tek varlık |
| Kart hover | `translateY(-5px)` + görsel `scale(1.05)` + kenarlık | Yalnızca `hover: hover` |
| Buton renk geçişi | CSS transition | |
| Scroll reveal | `@supports (animation-timeline: view())` + `.reveal` | JS yok; desteklemeyen tarayıcıda içerik görünür |
| Carousel geçişi | `scroll-snap` + `scrollTo` | Reduced-motion'da `auto` |

`prefers-reduced-motion: reduce` → tüm animasyon/geçişler ve yumuşak kaydırma kapatılır
(`globals.css` base kuralları).

## Responsive kırılımlar

Test hedefleri: 3840, 2560, 1920 (3xl), 1440, 1366, 1024, 768, 430, 390, 360 px. Ana eşikler:
`sm 640`, `lg 1024` (header masaüstü nav / hero yan düzen / ilkeler 4 sütun), `xl 1280`, `3xl 1920`.
Mobilde: hero görseli metnin altına geçer, nav hamburger + tam yükseklik panel olur, ilkeler
tek/iki sütun, oyun kartları yatay kaydırmalıdır. `body { overflow-x: clip }` + `container-zeno`.

## Asset hattı

`scripts/process-assets.mjs` (sharp): kaynak dosyalardan web sürümlerini üretir, favicon/OG
görsellerini oluşturur ve `docs/asset-manifest.generated.md` raporunu yazar. Kaynaklar
`docs/references/source-assets/` altında arşivlenir; `/public` içine orijinaller kopyalanmaz.
`next.config.ts` görselleri yalnızca yerel dosyalardan optimize eder (AVIF/WebP).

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
