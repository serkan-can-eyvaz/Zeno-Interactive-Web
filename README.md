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

- **Header:** orijinal logo, masaüstü yatay navigasyon (aktif bölüm göstergesi, scroll'da kontrollü
  sticky arka plan), dil değiştirici, mobilde erişilebilir hamburger menü (odak tuzağı, `Esc`,
  arka plan scroll kilidi). Henüz olmayan modüller (Blog, Gizlilik, Kullanım Şartları) pasif
  gösterilir — 404'e gidilmez.
- **Hero:** referanstaki kompozisyon — solda etiket, 3 satırlık H1 (son satır kırmızı), açıklama,
  iki CTA; sağda orijinal Z mark geometrisi + değiştirilebilir görsel + okunabilirlik gradyanları.
- **Öne Çıkan Oyunlar:** `src/data/games.ts`'ten beslenen açılı (clip-path) kart carousel'i; tek
  oyunda/taşmada oklar gizlenir, mobilde yatay kaydırma, klavye (`←/→/Home/End`) ve noktalar.
  İlk gerçek oyun: **Magic Card: Aetherion** (durum: Geliştirme Aşamasında, Steam linki yok →
  satın alma butonu görünmez) + nötr "Yeni dünyalar yolda" kartı.
- **Stüdyo Prensipleri** (4 sütun), **Stüdyo Kültürü** (8 ilke + değiştirilebilir görsel),
  **Vizyon & Misyon**.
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
  `public/assets/games/<slug>/cover.webp` olarak koyun. Bileşen değişikliği gerekmez.
- **Görseller:** `docs/asset-manifest.md` içindeki "Placeholder değiştirme rehberi".
- **Navigasyon / footer linkleri:** `src/config/navigation.config.ts` (`enabled: true` yapmak yeterli).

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
