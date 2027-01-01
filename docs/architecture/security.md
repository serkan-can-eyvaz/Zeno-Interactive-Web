# Güvenlik

## İçerik Güvenliği Politikası (CSP)

CSP her istekte **nonce** ile dinamik üretilir (`src/lib/csp.ts` + `src/proxy.ts`):

```
default-src 'self';
script-src 'self' 'nonce-<rastgele>' 'strict-dynamic';   (dev'de ek olarak 'unsafe-eval')
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
media-src 'self';
connect-src 'self';                                       (dev'de ws: wss:)
object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; frame-src 'none'; manifest-src 'self'
```

- `proxy.ts` nonce'u istek başlıklarına (`x-nonce`, `content-security-policy`) ekler; Next.js bunu
  kendi bootstrap script'lerine uygular, JSON-LD `<script>` etiketi de aynı nonce'u alır (`components/seo/JsonLd.tsx`).
- `style-src` içindeki `'unsafe-inline'` React'in `style={{…}}` çıktısı için gereklidir (ör. `--rise-delay`).
  Harici stil kaynağına izin verilmez.
- **Tema (REV03, varsayılan Light — REV04) satır içi script kullanmaz:** tema tercihi `zeno-theme`
  çerezinden sunucuda (`cookies()`) okunur ve `<html data-theme>` SSR'de doğru üretilir (çerez yoksa
  / geçersizse `light`); CSP nonce'u veya `script-src` politikası değişmemiştir. İstemci tarafı tema
  durumu yalnızca harici Next.js paketindedir. Logo animasyonu tamamen CSS'tir; türetilmiş kenar
  maskesi aynı origin'den (`img-src 'self'`) servis edilen statik bir PNG'dir.
- `img-src` yalnızca aynı origin'i kapsar (`next/image` optimize edici + `data:`/`blob:`).
- **Sinematik intro (REV05) satır içi script kullanmaz:** oturum işareti sunucuda okunabilen
  oturumluk birinci taraf çerezle (`zeno-intro-seen`; `Max-Age` yok, `Path=/`, `SameSite=Lax`,
  HTTPS'te `Secure`) ve tarayıcıda `sessionStorage` ile tutulur; `<html data-intro-active>` SSR'de
  üretilir. Chrome, anahtarlar ve CSP nonce'u değişmemiştir; intro videosu aynı origin'den
  `media-src 'self'` kapsamında servis edilir, üçüncü taraf istek/izleme yoktur.
- Not: nonce'lu CSP sayfaları dinamik SSR yapar (`ƒ /[locale]`). Bu, spec'teki "SSR veya uygun
  statik ön üretim" seçeneğine uygundur. İleride tam statik ön üretim (CDN) gerekirse CSP
  `next.config.ts` içinde hash tabanlı sabit politikaya taşınabilir.

## HTTP başlıkları (`next.config.ts`, tüm rotalar + `proxy.ts`)

| Başlık | Değer |
| --- | --- |
| `Content-Security-Policy` | yukarıdaki politika (istek başına nonce) |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` (CSP `frame-ancestors 'none'` ile birlikte) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `X-DNS-Prefetch-Control` | `on` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` (yalnızca production) |
| `X-Powered-By` | kaldırıldı (`poweredByHeader: false`) |

Statik dosya önbelleği: `/assets/*` 1 gün + `stale-while-revalidate`; `/fonts/*` 30 gün immutable.

## İndeksleme ve arama motorları

- İndeksleme **opt-in**'dir: `NEXT_PUBLIC_ALLOW_INDEXING=true` **ve** gerçek `NEXT_PUBLIC_SITE_URL`
  tanımlı değilse `robots.txt` her şeyi engeller (`Disallow: /`) ve sayfalarda
  `<meta name="robots" content="noindex, nofollow">` olur.
- `NEXT_PUBLIC_SITE_URL` boşken canonical/hreflang/OG mutlak URL'leri **üretilmez** ve sitemap boş
  döner — doğrulanmamış sahte domain kullanılmaz.
- Gizli SEO metni, keyword stuffing veya izleme amaçlı gizli içerik yoktur.

## Bağlantılar ve formlar

- Dış bağlantılar (Steam, sosyal medya) `target="_blank" rel="noopener noreferrer"` ile açılır.
- Sosyal medya URL'leri yalnızca `https://` şemasıyla ve env üzerinden eklenir
  (`src/config/social.config.ts`); doğrulanmamışsa hiç render edilmez.
- Sitede kullanıcı verisi toplayan form, analitik veya üçüncü taraf izleme betiği yoktur. Tek çerez
  birinci taraf, işlevsel tercih çerezidir: `zeno-theme` (`dark` / `light`, 1 yıl, `SameSite=Lax`,
  HTTPS'te `Secure`; yalnızca SSR'de doğru temayı çizmek için okunur, izleme amacı taşımaz; yoksa
  varsayılan `light`'tır).
  Aynı tercihin bir yansıması `localStorage` içinde tutulur.
- Backend/API yoktur; bu fazda sunucu tarafı yüzey yalnızca SSR + `next/image` optimize edicidir.

## Ortam değişkenleri ve sırlar

- `.env.example` tüm değişkenleri açıklar; gerçek `.env*` dosyaları `.gitignore` ile dışarıdadır.
- Yalnızca `NEXT_PUBLIC_*` değişkenleri istemciye açıktır; bu projede hepsi zaten herkese açık
  bilgilerdir (site URL'si, iletişim e-postası, sosyal adresler). Sır niteliğinde değer
  `NEXT_PUBLIC_` önekine konulmamalıdır.

## Bağımlılık güvenliği

- Çalışma zamanı bağımlılığı azdır: `next`, `react`, `react-dom`, `next-intl`, `lucide-react`.
- `npm audit` düzenli çalıştırılmalı; sürüm yükseltmeleri `package-lock.json` ile sabitlenir.
- `sharp` yalnızca `scripts/process-assets.mjs` (devDependency) için kullanılır; çalışma zamanı
  görsel optimizasyonu Next.js'in kendi `sharp` bağımlılığını kullanır.

## Yayın öncesi kontrol listesi

- [ ] Gerçek domain doğrulandı ve `NEXT_PUBLIC_SITE_URL` ayarlandı (HTTPS).
- [ ] `NEXT_PUBLIC_ALLOW_INDEXING=true` yalnızca production ortamında.
- [ ] Reverse proxy'de HTTPS/TLS (HSTS için), HTTP→HTTPS yönlendirmesi.
- [ ] `npm audit` ve sürüm güncellemeleri gözden geçirildi.
