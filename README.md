# Zeno Interactive — Kurumsal Web Sitesi

**ZENO-WEB-001: Corporate Website Foundation & Homepage**

Zeno Interactive için Next.js (App Router) tabanlı, çok dilli (EN/TR), SEO uyumlu, erişilebilir ve
genişletilebilir kurumsal web sitesi temeli ve ana sayfası. Tek bir oyuna bağlı değildir; oyun
vitrini merkezî veri kaynağından beslenir.

> Bu depo `Zeno_Interactive_Website` klasöründe bağımsız bir Git deposudur. Magic Card oyun
> projesi, Unity projesi veya başka bir depo ile ilgisi yoktur.

## Hızlı başlangıç

Gereksinim: Node.js ≥ 20.9 (geliştirme Node 22 ile yapıldı), npm.

```bash
npm install
npm run dev          # http://localhost:3000  (→ /en'e yönlenir; Türkçe: /tr)
```

Port 3000 doluysa: `npx next dev -p 3001`.

Diğer komutlar:

| Komut                                     | Açıklama                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| `npm run build` / `npm start`             | Production build / sunucu (`output: standalone`)                                  |
| `npm run typecheck`                       | TypeScript denetimi                                                               |
| `npm run lint`                            | ESLint                                                                            |
| `npm run format` / `npm run format:check` | Prettier                                                                          |
| `npm test`                                | İçerik/çeviri tutarlılık testleri (`node --test`)                                 |
| `npm run assets`                          | `scripts/process-assets.mjs` — asset üretimi + `docs/asset-manifest.generated.md` |

## Yapılandırma (`.env`)

`.env.example` dosyasını `.env.local` olarak kopyalayın. Varsayılanlar güvenlidir: domain ve
indeksleme kapalıdır.

| Değişken                     | Varsayılan | Açıklama                                                                          |
| ---------------------------- | ---------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`       | boş        | Doğrulanmış production domain'i. Boşken canonical/hreflang/sitemap üretilmez.     |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `false`    | `true` + geçerli URL yoksa her şey `noindex`.                                     |
| `NEXT_PUBLIC_CONTACT_EMAIL`  | boş        | Footer iletişim e-postası.                                                        |
| `NEXT_PUBLIC_SOCIAL_*_URL`   | boş        | Steam, YouTube, Discord, Instagram, X — yalnızca doğrulanmış `https://` adresler. |

## Neler var?

- **Header:** orijinal logo (üzerinde çok katmanlı metalik refleks animasyonu — REV04), masaüstü
  yatay navigasyon (aktif bölüm göstergesi, scroll'da kontrollü sticky arka plan), tema değiştirici,
  dil değiştirici, mobilde erişilebilir hamburger menü (odak tuzağı, `Esc`, arka plan scroll
  kilidi). Sağ küme sırası: navigasyon → tema değiştirici → dil değiştirici; tema düğmesi mobil
  menüde de vardır. Henüz olmayan modüller (Blog, Gizlilik, Kullanım Şartları) pasif gösterilir —
  404'e gidilmez.
- **Sinematik açılış (REV05):** Yeni oturumda ana sayfanın üzerinde tam ekran siyah katmanda
  orijinal Zeno Interactive intro videosu bir kez, sessiz ve otomatik oynar (WebM/VP9 tercih,
  MP4/H.264 yedek; yalnızca biri indirilir). Ana sayfa arka planda normal SSR ile yüklenmeye devam
  eder; video bitince 500 ms yumuşak opacity geçişiyle açılır. Oturum başına tek gösterim
  (`sessionStorage` + oturumluk çerez), görünür atla butonu yoktur — `ESC`, tıklama, dokunma veya
  klavye (Enter/Space) ile atlanır. Hata, yükleme zaman aşımı (1.5 s), 8 s güvenlik zaman aşımı,
  `prefers-reduced-motion` ve Data Saver durumlarında otomatik kapanır; intro aktifken header logo
  refleksi duraklar. Ayrıntı: `src/config/intro.config.ts`, `docs/architecture/overview.md`,
  `docs/asset-manifest.md`.
- **Global tema sistemi (REV03; varsayılan Light — REV04):** Light (varsayılan) + Dark;
  `html[data-theme]`, merkezî token'lar (`src/styles/tokens.css`), `src/config/theme.config.ts`,
  `ThemeProvider` / `ThemeToggle`. Tercih `zeno-theme` çerezinden sunucuda okunur (ilk yüklemede
  yanlış tema parlaması yok, satır içi script yok → CSP değişmez). İlk ziyaretçi, çerezi olmayan
  veya geçersiz çerezle gelen Light görür; daha önce Dark seçmiş ziyaretçinin `dark` tercihi
  korunur; işletim sisteminin tema tercihi varsayılanı değiştirmez. Hero, oyun kartları, kültür
  görseli ve footer "dark ada" olarak iki temada da koyu kalır; onaylı hero görseli her iki temada
  aynıdır. Logo, mevcut şeffaf dosyanın alfa maskesi üzerinde beş katmanlı **Premium Metallic
  Specular Reflection** ile çalışır (geniş metalik gövde + platin çekirdek + orijinal alfasından
  türetilmiş kenar maskesiyle Z kenar parlaması); açılıştan 1.2 s sonra 2.4 s geçiş, 15 s döngü,
  hover/odak/tema değişiminde tek seferlik; logo tonu gerçek header yüzeyine göre seçilir (açık
  zeminde antrasit + gümüş, koyu zeminde beyaz + çelik/platin). `prefers-reduced-motion` altında
  logo animasyonu kapalıdır.
- **Hero (tek parça onaylı görsel):** Kullanıcının onayladığı nihai hero görseli (`hero-zeno-2k.webp`,
  2560×1440; orijinali `hero-zeno-original.png`) tek arka plan katmanıdır — Z geometrisi, kale, şelaleler,
  şövalye ve kızıl yapraklar görselin kendisindedir; üzerine ikinci Z/maske/dekoratif katman eklenmez ve
  görsel statiktir. Solda etiket, 3 satırlık H1 (son satır kırmızı), açıklama ve iki CTA; masaüstünde
  görsel sağa yaslıdır (dar ekranlarda yalnızca karanlık sol bölge kırpılır), mobil ve dikey-yüksek
  tabletlerde metnin altında tam 16:9 gelir. Ayar: `siteConfig.images.hero.focalPoint` (`desktop` /
  `mobile`), `--hero-art-width` (`src/styles/tokens.css`).
- **Öne Çıkan Oyunlar (REV06 — genişletilmiş vitrin):** Bölüm başlığı üstte (kırmızı etiket,
  güçlü başlık, kısa açıklama; carousel kontrolleri yalnızca taşmada sağ üstte); altında tam
  genişlikte büyük sinematik açılı kart sırası. `src/data/games.ts`'ten beslenir; Aetherion
  (≈%60) + nötr "Yeni dünyalar yolda" kartı (≈%40). Mobil/tablette yatay kaydırma, klavye
  (`←/→/Home/End`) ve noktalar; tek oyunda/taşmada oklar gizlenir. İlk gerçek oyun:
  **Magic Card: Aetherion** (durum: Geliştirme Aşamasında, Steam linki yok → satın alma butonu
  görünmez).
- **Stüdyo Kültürü** (8 ilke + değiştirilebilir görsel) ve **Vizyon & Misyon** (`#studio`
  çapası — Stüdyo Prensipleri bölümü REV06 ile kaldırılmıştır).
- **Footer:** logo, marka açıklaması, navigasyon, pasif yasal linkler, iletişim (yapılandırılana
  kadar "yakında" metni), sosyal hesaplar (yalnızca yapılandırılanlar), dinamik telif yılı.
- **SEO:** Metadata API, canonical/hreflang (domain tanımlandığında), OG/Twitter kartları, JSON-LD
  (Organization, WebSite, VideoGame), `robots.txt`, `sitemap.xml`, özel 404, tek H1, anlamsal başlık
  hiyerarşisi.
- **Güvenlik:** istek başına nonce'lu CSP, güvenlik başlıkları, güvenli dış bağlantılar, izleme yok.
- **Erişilebilirlik:** skip-link, görünür odak, ARIA durumları, `prefers-reduced-motion`, dokunma
  hedefleri, anlamlı alt metinler.
- **Docker / VDS hazırlığı:** `Dockerfile` (standalone, non-root) + `docs/architecture/deployment.md`.

## İçerik güncelleme

- **Metinler:** `messages/en.json`, `messages/tr.json` (anahtar yapısı aynı olmalı — `npm test` doğrular).
- **Yeni oyun:** `src/data/games.ts`'e kayıt ekleyin (`coverImage`, `status`, `descriptionKey`,
  `sortOrder`…), iki dil dosyasına `games.items.<descriptionKey>.description` ekleyin, kapağı
  `public/assets/games/<slug>/cover.webp` olarak koyun. Kendi logosunu taşıyan resmi Steam kapsülü
  kullanılacaksa `coverLayout: 'capsule'` ekleyin (HTML başlık görsel olarak gizlenir). Bileşen
  değişikliği gerekmez.
- **Görseller:** `docs/asset-manifest.md` içindeki "Placeholder değiştirme rehberi" ve kalıcı
  **görsel çözünürlük standardı** (hero 2560×1440, oyun kapakları ≥2560 px genişlik, stüdyo/arka plan
  görselleri 2K; 4K üretim/upscale yok — istisnalar yalnızca onaylı hero orijinalinin 2560×1440'e ve
  resmi Aetherion Steam kapsülünün 2560×1467'ye 2K yükseltmeleridir).
- **Navigasyon / footer linkleri:** `src/config/navigation.config.ts` (`enabled: true` yapmak yeterli).
- **Tema:** renkler yalnızca `src/styles/tokens.css` içindeki Dark/Light bloklarından gelir
  (bileşenlerde sabit renk kullanılmaz); çerez adı, geçiş süresi, varsayılan tema (`light`) ve meta
  renkleri `src/config/theme.config.ts` içindedir. Yeni sayfalar aynı `ThemeToggle`, `ThemeProvider`
  ve `Logo` bileşenlerini kullanır; görsel üstü koyu bölümler `data-surface="dark"` ile işaretlenir.
  Logo kenar maskesi orijinal logodan `npm run assets:mask` ile yeniden türetilebilir
  (`scripts/derive-logo-mask.mjs` → `public/assets/brand/logos/zeno-logo-edge-mask.png`).
- **Sinematik intro videosu:** `public/assets/brand/intro/zeno-intro.{webm,mp4}` dosyalarını
  değiştirin ve `src/config/intro.config.ts` içindeki `assetVersion` değerini artırın (yeniden
  değiştirme prosedürü: `docs/asset-manifest.md`). Davranış (`enabled`, `playbackPolicy`, süreler) yalnızca
  aynı config dosyasından yönetilir.

## Dokümantasyon

- [`docs/architecture/overview.md`](docs/architecture/overview.md) — mimari, token'lar, veri akışı, animasyonlar
- [`docs/architecture/security.md`](docs/architecture/security.md) — CSP, başlıklar, indeksleme, sırlar
- [`docs/architecture/deployment.md`](docs/architecture/deployment.md) — VDS/Docker/reverse proxy hazırlığı
- [`docs/asset-manifest.md`](docs/asset-manifest.md) — tüm varlıklar, kaynakları, durumları
- [`docs/references/README.md`](docs/references/README.md) — referans ve orijinal marka dosyaları

## Bilinen açık maddeler (kullanıcı onayı bekleyen)

- **Magic Card: Aetherion** adının resmî yazımı, durumu (`in-development`) ve platformları
  doğrulanmalı; Steam mağaza URL'si doğrulandığında `src/data/games.ts` → `steamUrl`.
- Placeholder görseller (hero görseli, Aetherion kapağı, kültür görseli) nihai asset'lerle değiştirilmeli.
- Gerçek domain, iletişim e-postası ve sosyal medya adresleri `.env` üzerinden girilmeli.
- Blog, Gizlilik Politikası, Kullanım Şartları ve diğer modüller bu fazın kapsamı dışındadır
  (bkz. ZENO-WEB-002+).
