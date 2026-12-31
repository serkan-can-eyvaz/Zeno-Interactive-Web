# Deployment (VDS) Hazırlığı

> **Durum:** Yalnızca hazırlık. Bu doküman bir yayın talimatı değildir; production deployment,
> DNS değişikliği veya mevcut VDS servislerinde değişiklik **kullanıcı onayı olmadan yapılmaz.**

## Hedef topoloji

```
İnternet → HTTPS / Reverse Proxy (Nginx, Caddy vb.) → Next.js (standalone, :3000) → Statik dosyalar / önbellek
```

- Next.js `output: 'standalone'` ile derlenir (`next.config.ts`). `.next/standalone/` yalnızca
  gerekli runtime dosyalarını ve `server.js`'i içerir; `.next/static/` ve `public/` kopyalanır.
- Uygulama 3000 portunda iç ağda dinler; dışarıya yalnızca reverse proxy açılır (TLS sonlandırma orada).
- `/assets/*` ve `/fonts/*` proxy/CDN düzeyinde de önbelleğe alınabilir (uygulama `Cache-Control`
  başlıklarını zaten gönderir; proxy bu başlıkları ezmemeli).

## Ortam değişkenleri

| Değişken | Örnek | Açıklama |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://zenointeractive.com` | Doğrulanmış production origin'i. Boşken canonical/hreflang/sitemap üretilmez. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` | Yalnızca production'da `true`. Aksi halde `noindex` + `robots.txt Disallow: /`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `info@…` | Footer iletişim linki (boşsa "iletişim bilgileri eklenecek" metni). |
| `NEXT_PUBLIC_SOCIAL_STEAM_URL` | `https://store.steampowered.com/…` | Doğrulanmış Steam sayfası |
| `NEXT_PUBLIC_SOCIAL_YOUTUBE_URL` | `https://www.youtube.com/@…` | |
| `NEXT_PUBLIC_SOCIAL_DISCORD_URL` | `https://discord.gg/…` | |
| `NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL` | `https://www.instagram.com/…` | |
| `NEXT_PUBLIC_SOCIAL_X_URL` | `https://x.com/…` | |

`NEXT_PUBLIC_*` değerleri **build sırasında** bundle'a gömülür: ortam dosyasını build'den önce
hazırlayın (veya `docker build --build-arg` ile geçirin; Dockerfile `ARG`/`ENV` yönlendirmesi içerir).
Sır niteliğinde değer koymayın — bunlar istemciye açıktır.

## Docker

Dosyalar: `Dockerfile` (çok aşamalı, `node:22-alpine`, non-root `nextjs` kullanıcısı, standalone
çıktı) ve `.dockerignore`.

```bash
# Build (public env değerleri build-time gömülür)
docker build \
  --build-arg NEXT_PUBLIC_SITE_URL=https://zenointeractive.com \
  --build-arg NEXT_PUBLIC_ALLOW_INDEXING=true \
  -t zeno-website:latest .

# Çalıştırma (yalnızca localhost'a açık, reverse proxy arkasında)
docker run -d --name zeno-website --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  zeno-website:latest
```

Notlar:
- Konteyner `HOSTNAME=0.0.0.0`, `PORT=3000` dinler; imaj ~ Node 22 alpine + standalone çıktı boyutundadır.
- Sağlık kontrolü: `GET /en` → 200 (Dockerfile içinde `HEALTHCHECK` tanımlıdır).
- HTTPS ve HSTS production'da reverse proxy TLS sonlandırması ile birlikte çalışır.

## Reverse proxy örneği (Nginx — referans, uygulanmadı)

```nginx
server {
  listen 443 ssl http2;
  server_name zenointeractive.com;

  # ssl_certificate ... (TLS yapılandırması mevcut VDS düzenine bırakılır)

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

- Proxy, uygulamanın gönderdiği güvenlik başlıklarını (CSP dahil) **ezmemelidir**; yalnızca
  eksikse HSTS ekleyin.
- `/_next/static/*` hash'li dosyalardır; proxy/CDN'de uzun süreli önbellek güvenlidir.

## Docker dışı kurulum (VDS üzerinde Node 22 ile)

```bash
npm ci
npm run build
NODE_ENV=production node .next/standalone/server.js
```

`standalone` çıktısında `.next/static` ve `public` klasörlerini `.next/standalone/` yanına kopyalamak
gerekir (Dockerfile bunu otomatik yapar). Süreç yöneticisi (systemd/pm2) için başlangıç komutu:
`node .next/standalone/server.js` (çalışma dizini: `.next/standalone`).

## Asset güncelleme stratejisi

- `/assets/*` 1 gün, `/fonts/*` 30 gün önbelleğe alınır. Bir görseli değiştirirken **yeni dosya adı**
  kullanın (ör. `hero-artwork-v2.webp`) veya proxy önbelleğini temizleyin; aksi halde ziyaretçiler
  eski dosyayı görür. `_next/static/*` dosyaları hash'li olduğundan bu sorunu yaşamaz.

## Rollback

- Önceki imaj etiketi (`zeno-website:<tarih>`) ile `docker run` değiştirilir; veritabanı/state yoktur.
- Yayın sonrası ilk kontroller: `/tr`, `/en`, `/robots.txt`, `/sitemap.xml`, 404 sayfası, CSP başlığı
  ve `x-nonce`'un her istekte değiştiği.
