# Asset Manifest — Zeno Interactive

Bu dosya sitede kullanılan her görsel/medya varlığını, kaynağını, hangi bileşende kullanıldığını ve
durumunu kayıt altına alır. **Durumu `Placeholder` olan varlıklar onaylanmış nihai asset değildir.**

| Durum | Anlamı |
| --- | --- |
| **Orijinal** | Kullanıcı tarafından sağlanan, değiştirilmeden arşivlenen dosya |
| **Türetilmiş** | Orijinal marka dosyasından web için teknik olarak dönüştürülmüş dosya (yeniden çizilmemiştir) |
| **Placeholder** | Yayına kadar nihai asset ile değiştirilmesi beklenen geçici görsel |
| **Final** | Onaylanmış nihai asset |

## Görsel çözünürlük standardı (kalıcı kural — ZENO-WEB-001-REV01)

Bu standart tüm mevcut ve gelecek modüller için geçerlidir:

| Varlık türü | Minimum çözünürlük | Not |
| --- | --- | --- |
| Hero görselleri | **2560×1440** (2K, 16:9) | Yatay/dikey kırpma `focalPoint` ile yönetilir |
| Oyun kapakları | **En az 2560 px genişlik** | Özgün en-boy oranı korunur (16:9 önerilir) |
| Stüdyo / kültür görselleri | **2K** (en az 2000 px uzun kenar) | Örn. 2000×2400 (5:6) |
| Arka plan görselleri | **2K** | |
| Gelecek blog / oyun tanıtım görselleri | **2K** | |
| Logo ve ikonlar | SVG veya yüksek çözünürlüklü şeffaf PNG | Orijinal brand oranları korunur |

Kurallar:

- **4K görsel üretimi veya upscale işlemi yapılmaz.** Düşük çözünürlüklü bir kaynak büyütülerek
  "yüksek çözünürlüklü" sayılmaz; interpolasyon detay eklemez.
- Minimum standardın altındaki kaynaklar nihai asset olarak kabul edilmez.
- **Tek istisna (ZENO-WEB-001-REV02):** Kullanıcının onayladığı nihai hero görseli 1672×941 geldiği için
  yalnızca bu görsel 2560×1440 standardına yükseltilir (Lanczos3 ≈1,53× + hafif unsharp mask; yeniden
  çizim, renk/perspektif/kompozisyon değişikliği ve 4K yoktur). Kaynak dosya değiştirilmeden korunur.
- **İkinci istisna (ZENO-WEB-001-REV07):** Magic Card: Aetherion resmi Steam ana kapsülü 1232×706
  geldiği için yalnızca bu görsel 2560×1467'ye yükseltilir (Lanczos3 ≈2,08× + hafif unsharp mask;
  yeniden çizim, logo/karakter/renk değişikliği ve 4K yoktur). Kaynak dosya değiştirilmeden korunur.
- Orijinal dosyalar korunur; web için WebP/AVIF gibi optimize türevler üretilir.
- 4K görsel mobil cihazlara gönderilmez: `next/image` + `sizes` + `deviceSizes` ile genişlik ve
  DPR'a göre uyarlanmış (responsive) görsel sistemi kullanılır.
- Düşük çözünürlüklü görsel CSS ile büyütülerek sunulmaz.
- Placeholder raster varlıklar vektör olarak **doğal çözünürlüğünde** üretilir; onaylı hero görseli ise
  orijinalinden yalnızca 2K WebP türevi olarak işlenir (`scripts/process-assets.mjs`).

## Web varlıkları

| Varlık | Kaynak | Web dosyası | Kullanan bileşen | Boyut (px) | Format / Ağırlık | Durum |
| --- | --- | --- | --- | --- | --- | --- |
| Zeno logo — yatay beyaz kilit | `docs/references/source-assets/zeno-logo-white-extracted.png` | `public/assets/brand/logos/zeno-logo-white.png` | `ui/Logo` (Header, Footer) | 960×246 | PNG (alfa) — 37.5 KB | Türetilmiş |
| Zeno logo — kenar parlaması maskesi (REV04) | `zeno-logo-white.png` alfa kanalı → chamfer mesafe dönüşümü (`scripts/derive-logo-mask.mjs`, `npm run assets:mask`); yalnızca glif kenarlarında ≈9 px bant, yeniden çizim yok | `public/assets/brand/logos/zeno-logo-edge-mask.png` | `globals.css` `.brand-logo__layer--edge` (Layer 04, yalnızca Z bölgesi) | 960×246 | PNG (palet, 64 ton) — 15.7 KB | Türetilmiş |
| Zeno sembolü — Z mark | `docs/references/source-assets/zeno-mark-extracted.png` | `public/assets/brand/symbols/zeno-mark-white.png` | `ui/Logo` / favicon kaynağı | 502×438 | PNG (alfa) — 10.4 KB | Türetilmiş |
| Uygulama ikonu | Z mark + `#080A0D` zemin | `src/app/icon.png` | Next.js metadata (favicon) | 256×256 | PNG — 7.5 KB | Türetilmiş |
| Apple touch icon | Z mark + `#080A0D` zemin | `src/app/apple-icon.png` | Next.js metadata | 180×180 | PNG — 4.9 KB | Türetilmiş |
| Favicon (büyük) | Z mark + `#080A0D` zemin | `public/favicon/zeno-mark-512.png` | PWA / manifest senaryoları için hazır | 512×512 | PNG — 18.1 KB | Türetilmiş |
| Favicon 32 | Z mark + `#080A0D` zemin | `public/favicon/favicon-32x32.png` | klasik favicon (`/favicon/favicon-32x32.png`) | 32×32 | PNG — 1.0 KB | Türetilmiş |
| Hero görseli — onaylı orijinal | Kullanıcının sağladığı nihai hero görseli (`Z Şehrine Bakan Zırhlı Kahraman.png`), değiştirilmeden kopyalandı | `public/assets/homepage/hero/hero-zeno-original.png` | Kaynak arşivi (kod tarafından servis edilmez; `npm run assets` girdisi) | 1672×941 | PNG — 2.16 MB | **Orijinal (Final)** |
| Hero görseli — 2K web türevi | Orijinalin Lanczos3 (≈1,53×) + hafif unsharp ile 2560×1440'e yükseltilmiş WebP türevi; yeniden çizim/renk değişikliği yok | `public/assets/homepage/hero/hero-zeno-2k.webp` | `homepage/Hero` (`siteConfig.images.hero.src`, tek arka plan katmanı) | **2560×1440** | WebP — 441.1 KB | **Final** |
| Magic Card: Aetherion — resmi Steam ana kapsülü (orijinal) | Kullanıcının sağladığı `Magic_Card_Aetherion_Kapsul_Main_1232x706.png`, değiştirilmeden kopyalandı (REV07) | `public/assets/games/aetherion/aetherion-main-capsule-original.png` | Kaynak arşivi (kod tarafından servis edilmez; `npm run assets` girdisi) | 1232×706 | PNG — 1.45 MB | **Orijinal (Final)** |
| Magic Card: Aetherion — 2K kapsül web türevi | Orijinalin Lanczos3 (≈2,08×) + hafif unsharp ile 2560×1467'ye yükseltilmiş WebP türevi; yeniden çizim/renk/logo değişikliği yok | `public/assets/games/aetherion/aetherion-main-capsule-2k.webp` | `games/GameCard` (`src/data/games.ts` → `coverImage`, `coverLayout: 'capsule'`; kartta dekoratif arka plan uzantısı + orijinal kapsül katmanı aynı dosyadan); OG/JSON-LD kapak görseli | **2560×1467** | WebP — 650.3 KB | **Final** |
| Nötr oyun kapağı | `scripts/process-assets.mjs` — SVG, 2560×1440'e doğal rasterize | `public/assets/placeholders/game-cover.webp` | `getGameCover()` yedek kapak | **2560×1440** | WebP — 29.8 KB | Placeholder (yedek) |
| Stüdyo kültürü görseli | `scripts/process-assets.mjs` — ızgara, yörünge yayları, kırmızı ışık + katmanlı sırt siluetleri; küçük orijinal Z amblemi (filigran değil) | `public/assets/studio/culture-placeholder.webp` | `homepage/StudioCulture` (`siteConfig.images.culture.src`) | **2000×2400** | WebP — 35.2 KB | **Placeholder** |
| Sosyal paylaşım görseli (OG/Twitter) | `scripts/process-assets.mjs` — orijinal logo + başlık | `public/assets/social/og-image.png` | `lib/seo` → `buildPageMetadata` (`siteConfig.images.ogImage`) | 1200×630 | PNG — 156.6 KB | Türetilmiş (marka) |
| Izgara dokusu | `scripts/process-assets.mjs` — 64×64 SVG tile | `public/assets/homepage/backgrounds/grid-tile.svg` | `globals.css` `.bg-grid` (404 arka planı; hero artık tam görsel kullanır) | 64×64 | SVG — 0.2 KB | Dekoratif |
| "Yeni dünyalar yolda" kartı | Kod ile çizilir (CSS), dosya yok | — | `games/GameCard` (`kind: 'upcoming'`) | — | — | Final (kod) |

> Hero kompozisyonu (ZENO-WEB-001-REV02): onaylı hero görseli tek parça arka plandır; Z geometrisi,
> kale, şelaleler, şövalye ve kızıl yapraklar görselin kendisindedir. Görselin üzerine ikinci bir Z,
> maske, clip-path veya dekoratif katman eklenmez. Eski prosedürel sahne (`hero-artwork.webp`,
> `scripts/lib/hero-scene.mjs`) ve Z maske/kenar dosyaları (`zeno-mark-mask.png`, `zeno-mark-rim.png`)
> REV02 ile kaldırılmıştır. Header/footer'daki orijinal Zeno logosu ve `zeno-mark-white.png` korunur.

> Logo animasyonu (ZENO-WEB-001-REV04): logo dosyası değiştirilmemiştir. Mevcut
> `public/assets/brand/logos/zeno-logo-white.png` orijinali (960×246, beyaz RGB + alfa) hem açık hem
> koyu header zemininde **alfa maskesi** olarak kullanılır; renk CSS `background-color` ile verilir
> (koyu yüzey / hero / footer: `#FFFFFF`, Light açık header zemini: `#14171C`). Metalik refleks
> katmanları (geniş gövde, platin çekirdek, Z kenar parlaması) aynı maskenin içindeki dekoratif
> katmanlardır; logo dışına taşmaz. Tek türetilmiş dosya, Layer 04'ün `zeno-logo-edge-mask.png`
> kenar maskesidir (orijinal alfa kanalından; bkz. yukarıdaki satır ve `scripts/derive-logo-mask.mjs`).
> REV03'ün tek katmanlı Light Sweep animasyonu REV04 ile kaldırılmıştır.

> Sinematik intro videosu (ZENO-WEB-001-REV05): kullanıcının sağladığı nihai 2K 60 fps kaynak
> video (`ZENO-INTRO_2K60/Zeno_Interactive_Intro_2K60_FINAL.mp4`: 2560×1440, 60 fps, H.264 High
> L5.1 + AAC, 7.533 s, 17.66 MB, orijinali değiştirilmedi/silinmedi) web için iki formata
> dönüştürüldü. Orijinal video tekrar kodlanmadı, yükseltilmedi, 4K üretilmedi, logo
> animasyonuna/sesi/görüntüsüne müdahale edilmedi. Web sürümlerinden ses kanalı çıkarıldı (intro
> her zaman sessiz oynar) ve MP4 fast-start hâle getirildi (oynatma için tüm dosyanın indirilmesi
> beklenmez). İki format aynı anda indirilmez: `<video>` içindeki `<source>` sırası WebM → MP4'tür
> ve tarayıcı yalnızca desteklediği ilkini ister. İntro gösterilmeyen oturumlarda video isteği hiç
> oluşmaz. Görüntüleme: katman videoyu `object-fit: cover` ile tam ekran 16:9 kaplar (letterbox
> yok; 16:9 olmayan ekranlarda kenarlardan eşit kırpılır). `assetVersion` = `'2'` (2K60 master).
> İlk REV05 teslimindeki geçici 1080p30 sürüm (`Zeno_Interactive_Intro_Update.mp4`, 1920×1080,
> 30 fps, 7.555 s) bu dosyalarla değiştirilmiştir; eski kaynak dosya kullanıcının `Downloads`
> klasöründe orijinal hâliyle durmaktadır.

### Sinematik intro videosu — yeniden değiştirme prosedürü (REV05 §14)

2K (2560×1440) 60 fps master 2027-01-01'de entegre edildi (`assetVersion: '2'`). Video ileride
yeniden değiştirilirse **bileşen/CSS/CSP değişikliği gerekmez**:

1. Kaynak dosyayı (`Downloads` vb.) olduğu gibi koruyun; üzerine yazmayın. Site dosyalarını
   değiştirin: yeni kaynağı aynı adlarla `public/assets/brand/intro/zeno-intro.mp4` (tercihen
   H.264 + fast-start, ses çıkarılmış) ve isteğe bağlı olarak `zeno-intro.webm` (VP9) üzerine
   koyun. Oran 16:9 kalmalı; upscale/4K/kırpma yapılmaz, video içeriğine müdahale edilmez.
   Kullanılan ses çıkarma + fast-start komutları:
   `ffmpeg -i <kaynak> -map 0:v:0 -c:v copy -an -movflags +faststart public/assets/brand/intro/zeno-intro.mp4`
   ve `ffmpeg -i <kaynak> -map 0:v:0 -c:v libvpx-vp9 -crf 28 -b:v 0 -row-mt 1 -an public/assets/brand/intro/zeno-intro.webm`.
2. `src/config/intro.config.ts` içindeki `assetVersion` değerini artırın (ör. `'2'` → `'3'`).
   Bu, URL'ye `?v=3` ekleyerek 1 günlük `/assets/*` önbelleğini ve tarayıcı medya önbelleğini
   devre dışı bırakır; dosya adlarının değişmesi gerekmez.
3. `npm test` (`zeno-intro.mp4` fast-start + ses içermemeli, `zeno-intro.webm` MP4'ten küçük
   olmalı) ve `npm run build` çalıştırın. Yeni süre `maxPlaybackDuration` (8 s) değerini aşarsa
   `intro.config.ts` içinde bu değeri güncelleyin (güvenlik zaman aşımı, doğal `ended` olayını
   kesmemelidir).
4. Bileşen, oturum/atla mantığı, CSP ve CSS değişmez; süre/çözünürlük videodan gelir.

| Sinematik intro videosu — MP4 (REV05, 2K60 final) | Kullanıcının sağladığı `Zeno_Interactive_Intro_2K60_FINAL.mp4` (değiştirilmedi; `C:\Users\serka\Downloads\ZENO-INTRO_2K60\` dışında arşivlenmedi) → `ffmpeg -map 0:v:0 -c:v copy -an -movflags +faststart` (yeniden kodlama yok) | `public/assets/brand/intro/zeno-intro.mp4` | `layout/StudioIntro` (`src/config/intro.config.ts` → `videoSources` yedek format) | 2560×1440 (16:9), 60 fps, 7.534 s | H.264 High L5.1 (video bit akışı orijinalle birebir), ses yok, fast-start (`moov` → `mdat`) — 18.32 MB | **Final (2K60)** |
| Sinematik intro videosu — WebM (REV05, 2K60 final) | Aynı kaynaktan `ffmpeg -c:v libvpx-vp9 -crf 28 -b:v 0 -row-mt 1` (ses yok, metadata yok; belirgin boyut avantajı ≈%73) | `public/assets/brand/intro/zeno-intro.webm` | `layout/StudioIntro` (tercih edilen format; tarayıcı yalnızca birini indirir) | 2560×1440 (16:9), 60 fps, 7.534 s | VP9 Profile 0, ses yok — 4.94 MB (SSIM ≈ 0.9938) | **Final (2K60)** |

## Arşivlenen orijinal kaynaklar (`/public` içinde servis edilmez)

| Dosya | Açıklama | Boyut | Durum |
| --- | --- | --- | --- |
| `docs/references/source-assets/zeno-logo-original.jpg` | Kullanıcının orijinal Zeno Interactive logosu (tam çözünürlük, değiştirilmedi) | 2752×1536 JPEG — 2.3 MB | **Orijinal** |
| `docs/references/source-assets/zeno-logo-white-extracted.png` | Kullanıcının orijinal dosyasından çıkarılmış beyaz yatay kilit (RGBA) | 1707×438 PNG — 84 KB | Orijinal (türetilmiş sürüm) |
| `docs/references/source-assets/zeno-mark-extracted.png` | Aynı orijinalden çıkarılmış bağımsız Z sembolü (RGBA) | 502×438 PNG — 16 KB | Orijinal (türetilmiş sürüm) |
| `docs/references/homepage-reference.png` | Onaylı ana sayfa tasarım referansı (sadece referans — sitede tek parça arka plan olarak kullanılmaz) | 1672×941 PNG | Referans |
| `public/assets/homepage/hero/hero-zeno-original.png` | Onaylı nihai hero görselinin değiştirilmemiş orijinali (REV02 dosya yapısı gereği `public/` altında tutulur; uygulama tarafından servis edilmez) | 1672×941 PNG — 2.16 MB | **Orijinal (Final)** |

## Yazı tipleri

| Aile | Kullanım | Lisans | Dosyalar (`public/fonts/`) |
| --- | --- | --- | --- |
| Space Grotesk (variable 300–700) | Başlıklar / display | SIL Open Font License 1.1 (ticari kullanıma açık) | `space-grotesk-latin.woff2`, `space-grotesk-latin-ext.woff2` |
| Inter (variable 100–900) | Gövde / arayüz | SIL Open Font License 1.1 (ticari kullanıma açık) | `inter-latin.woff2`, `inter-latin-ext.woff2` |

Türkçe karakterler (ğ, ş, ı, İ, ö, ü, ç) `latin-ext` alt kümeleriyle kapsanır; Türkçe sayfalarda bu
dosyalar da `<link rel="preload">` ile önceden yüklenir.

## Placeholder değiştirme rehberi

Kod değişikliği gerekmeden değiştirilebilenler:

- **Hero görseli:** Onaylı nihai görsel `public/assets/homepage/hero/hero-zeno-2k.webp` olarak servis
  edilir (`siteConfig.images.hero.src`). Orijinali değiştirmeden `hero-zeno-original.png` üzerine koyup
  `npm run assets` çalıştırmak 2K WebP türevini yeniden üretir. Görsel yalnızca **bir kez**, tek
  arka plan katmanı olarak render edilir; üzerine ikinci Z/maske eklenmez. Yerleşim
  `siteConfig.images.hero.focalPoint` (`desktop` → sağ kenara hizalama için `x: 100`; `mobile` → `50/50`),
  `--hero-art-width` (`src/styles/tokens.css`) ve `.hero-art-frame` / `.hero-scrim` (`src/app/globals.css`)
  ile yönetilir. Masaüstü kompozisyonu yalnızca `min-width: 1024px` **ve** `min-aspect-ratio: 5/4`
  koşulunda uygulanır; dikey/yüksek ekranlarda ve mobilde metin üstte, görsel altta tam 16:9 gelir.
  Dosya adı değişirse CDN/tarayıcı önbelleği için yeni ad kullanın (`next.config.ts` `/assets/*` için
  1 gün `Cache-Control` tanımlar).
- **Oyun kapağı:** `public/assets/games/<slug>/cover.webp` (**en az 2560 px genişlik**, özgün oran
  korunur; 16:9 önerilir) veya `src/data/games.ts` içindeki `coverImage`. Kendi logosunu taşıyan
  resmi kapsül görselleri `coverLayout: 'capsule'` ile işaretlenir (başlık görselde tekrarlanmaz; görsel kartı
  kaplayan hafif blur'lu uzantı + doğal oranlı orijinal kapsül katmanı olarak kullanılır).
- **Kültür görseli:** `public/assets/studio/culture-placeholder.webp` (**2K**, örn. 2000×2400, 5:6)
  veya `siteConfig.images.culture.src`. Alternatif metin: `messages/*.json` → `culture.imageAlt`.
- **Sosyal paylaşım görseli:** `public/assets/social/og-image.png` (1200×630).
- **Logo / Z mark:** `siteConfig.images.logo` ve `siteConfig.images.mark`; orijinal logo asla yeniden
  çizilmez, yalnızca dosya değiştirilir (header/footer ve favicon'lar). Hero için Z maskesi üretilmez.
- **Sinematik intro videosu:** `public/assets/brand/intro/zeno-intro.{webm,mp4}` dosyalarını
  değiştirin ve `src/config/intro.config.ts` → `assetVersion` değerini artırın (ayrıntı: yukarıdaki
  "2K ile değiştirme prosedürü").

> `docs/asset-manifest.generated.md` dosyası `npm run assets` tarafından otomatik üretilen ölçüm
> tablosudur (boyut/format). Bu doküman ise elle bakımı yapılan kayıt defteridir.

## Gelecek için planlanan formatlar

- Video: REV05 ile sinematik intro için MP4 (H.264) + WebM (VP9) kullanılmaya başlandı; ileride
  arka plan/trailer videoları için aynı ikili format yaklaşımı (tercihen AV1 WebM) izlenebilir.
- Oyun ekran görüntüleri: WebP/AVIF (en az 2K), `next/image` ile responsive `sizes`.
