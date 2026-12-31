# Asset Manifest — Zeno Interactive

Bu dosya sitede kullanılan her görsel/medya varlığını, kaynağını, hangi bileşende kullanıldığını ve
durumunu kayıt altına alır. **Durumu `Placeholder` olan varlıklar onaylanmış nihai asset değildir.**

| Durum | Anlamı |
| --- | --- |
| **Orijinal** | Kullanıcı tarafından sağlanan, değiştirilmeden arşivlenen dosya |
| **Türetilmiş** | Orijinal marka dosyasından web için teknik olarak dönüştürülmüş dosya (yeniden çizilmemiştir) |
| **Placeholder** | Yayına kadar nihai asset ile değiştirilmesi beklenen geçici görsel |
| **Final** | Onaylanmış nihai asset |

## Web varlıkları

| Varlık | Kaynak | Web dosyası | Kullanan bileşen | Boyut (px) | Format / Ağırlık | Durum |
| --- | --- | --- | --- | --- | --- | --- |
| Zeno logo — yatay beyaz kilit | `docs/references/source-assets/zeno-logo-white-extracted.png` | `public/assets/brand/logos/zeno-logo-white.png` | `ui/Logo` (Header, Footer) | 960×246 | PNG (alfa) — 37.5 KB | Türetilmiş |
| Zeno sembolü — Z mark | `docs/references/source-assets/zeno-mark-extracted.png` | `public/assets/brand/symbols/zeno-mark-white.png` | `homepage/Hero` (hero geometrisi + ışık taraması), `studio/culture-placeholder.webp` kaynağı | 502×438 | PNG (alfa) — 10.4 KB | Türetilmiş |
| Uygulama ikonu | Z mark + `#080A0D` zemin | `src/app/icon.png` | Next.js metadata (favicon) | 256×256 | PNG — 7.5 KB | Türetilmiş |
| Apple touch icon | Z mark + `#080A0D` zemin | `src/app/apple-icon.png` | Next.js metadata | 180×180 | PNG — 4.9 KB | Türetilmiş |
| Favicon (büyük) | Z mark + `#080A0D` zemin | `public/favicon/zeno-mark-512.png` | PWA / manifest senaryoları için hazır | 512×512 | PNG — 18.1 KB | Türetilmiş |
| Favicon 32 | Z mark + `#080A0D` zemin | `public/favicon/favicon-32x32.png` | klasik favicon (`/favicon/favicon-32x32.png`) | 32×32 | PNG — 1.0 KB | Türetilmiş |
| Hero görseli | `docs/references/homepage-reference.png` sağ taraf kırpması (sol 1150, üst 70, 522×445 — referanstaki Z ve yazılar hariç) | `public/assets/homepage/hero/hero-artwork.webp` · `.avif` | `homepage/Hero` (`siteConfig.images.hero`) | 522×445 | WebP 44.4 KB · AVIF 26.9 KB | **Placeholder** |
| Magic Card: Aetherion kapak | `scripts/process-assets.mjs` ile üretilen SVG kompozisyon (yelpaze kartlar) | `public/assets/games/aetherion/cover.webp` | `games/GameCard` (`src/data/games.ts` → `coverImage`) | 1280×720 | WebP — 21.5 KB | **Placeholder** |
| Nötr oyun kapağı | `scripts/process-assets.mjs` ile üretilen SVG | `public/assets/placeholders/game-cover.webp` | `getGameCover()` yedek kapak | 1280×720 | WebP — 10.4 KB | Placeholder (yedek) |
| Stüdyo kültürü görseli | `scripts/process-assets.mjs` — orijinal Z mark + ızgara + kırmızı vurgu kompozisyonu | `public/assets/studio/culture-placeholder.webp` | `homepage/StudioCulture` (`siteConfig.images.culture`) | 1200×1440 | WebP — 20.3 KB | **Placeholder** |
| Sosyal paylaşım görseli (OG/Twitter) | `scripts/process-assets.mjs` — orijinal logo + başlık | `public/assets/social/og-image.png` | `lib/seo` → `buildPageMetadata` (`siteConfig.images.ogImage`) | 1200×630 | PNG — 156.6 KB | Türetilmiş (marka) |
| Izgara dokusu | `scripts/process-assets.mjs` — 64×64 SVG tile | `public/assets/homepage/backgrounds/grid-tile.svg` | `globals.css` `.bg-grid` (Hero, 404 arka planı) | 64×64 | SVG — 0.2 KB | Dekoratif |
| "Yeni dünyalar yolda" kartı | Kod ile çizilir (CSS), dosya yok | — | `games/GameCard` (`kind: 'upcoming'`) | — | — | Final (kod) |

## Arşivlenen orijinal kaynaklar (`/public` içinde servis edilmez)

| Dosya | Açıklama | Boyut | Durum |
| --- | --- | --- | --- |
| `docs/references/source-assets/zeno-logo-original.jpg` | Kullanıcının orijinal Zeno Interactive logosu (tam çözünürlük, değiştirilmedi) | 2752×1536 JPEG — 2.3 MB | **Orijinal** |
| `docs/references/source-assets/zeno-logo-white-extracted.png` | Kullanıcının orijinal dosyasından çıkarılmış beyaz yatay kilit (RGBA) | 1707×438 PNG — 84 KB | Orijinal (türetilmiş sürüm) |
| `docs/references/source-assets/zeno-mark-extracted.png` | Aynı orijinalden çıkarılmış bağımsız Z sembolü (RGBA) | 502×438 PNG — 16 KB | Orijinal (türetilmiş sürüm) |
| `docs/references/homepage-reference.png` | Onaylı ana sayfa tasarım referansı (sadece referans — sitede tek parça arka plan olarak kullanılmaz) | 1672×941 PNG | Referans |

## Yazı tipleri

| Aile | Kullanım | Lisans | Dosyalar (`public/fonts/`) |
| --- | --- | --- | --- |
| Space Grotesk (variable 300–700) | Başlıklar / display | SIL Open Font License 1.1 (ticari kullanıma açık) | `space-grotesk-latin.woff2`, `space-grotesk-latin-ext.woff2` |
| Inter (variable 100–900) | Gövde / arayüz | SIL Open Font License 1.1 (ticari kullanıma açık) | `inter-latin.woff2`, `inter-latin-ext.woff2` |

Türkçe karakterler (ğ, ş, ı, İ, ö, ü, ç) `latin-ext` alt kümeleriyle kapsanır; Türkçe sayfalarda bu
dosyalar da `<link rel="preload">` ile önceden yüklenir.

## Placeholder değiştirme rehberi

Kod değişikliği gerekmeden değiştirilebilenler:

- **Hero görseli:** `public/assets/homepage/hero/hero-artwork.webp` dosyasını aynı adla değiştirin
  (öneri: ≥ 1920 px genişlik, 16:10–4:3 arası, koyu/atmosferik; metin ve logo gömülü olmamalı) veya
  `siteConfig.images.hero.src` değerini güncelleyin. `.avif` kopyasını da üretmek için
  `npm run assets` çalıştırın.
- **Oyun kapağı:** `public/assets/games/<slug>/cover.webp` (öneri: 1600×900, 16:9) veya
  `src/data/games.ts` içindeki `coverImage`.
- **Kültür görseli:** `public/assets/studio/culture-placeholder.webp` (öneri: 1200×1440, 5:6) veya
  `siteConfig.images.culture.src`. Alternatif metin: `messages/*.json` → `culture.imageAlt`.
- **Sosyal paylaşım görseli:** `public/assets/social/og-image.png` (1200×630).
- **Logo / Z mark:** `siteConfig.images.logo` ve `siteConfig.images.mark`; orijinal logo asla yeniden
  çizilmez, yalnızca dosya değiştirilir.

> `docs/asset-manifest.generated.md` dosyası `npm run assets` tarafından otomatik üretilen ölçüm
> tablosudur (boyut/format). Bu doküman ise elle bakımı yapılan kayıt defteridir.

## Gelecek için planlanan formatlar

- Video: MP4 (H.264) + WebM (VP9/AV1) — arka plan/trailer videoları için; bu fazda eklenmedi.
- Oyun ekran görüntüleri: WebP/AVIF, `next/image` ile responsive `sizes`.
