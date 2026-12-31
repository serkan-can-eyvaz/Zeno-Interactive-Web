# syntax=docker/dockerfile:1

# ---------- 1. Dependencies ----------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---------- 2. Build ----------
FROM node:22-alpine AS builder
WORKDIR /app
ARG NEXT_PUBLIC_SITE_URL=""
ARG NEXT_PUBLIC_ALLOW_INDEXING="false"
ARG NEXT_PUBLIC_CONTACT_EMAIL=""
ARG NEXT_PUBLIC_SOCIAL_STEAM_URL=""
ARG NEXT_PUBLIC_SOCIAL_YOUTUBE_URL=""
ARG NEXT_PUBLIC_SOCIAL_DISCORD_URL=""
ARG NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL=""
ARG NEXT_PUBLIC_SOCIAL_X_URL=""
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_ALLOW_INDEXING=$NEXT_PUBLIC_ALLOW_INDEXING \
    NEXT_PUBLIC_CONTACT_EMAIL=$NEXT_PUBLIC_CONTACT_EMAIL \
    NEXT_PUBLIC_SOCIAL_STEAM_URL=$NEXT_PUBLIC_SOCIAL_STEAM_URL \
    NEXT_PUBLIC_SOCIAL_YOUTUBE_URL=$NEXT_PUBLIC_SOCIAL_YOUTUBE_URL \
    NEXT_PUBLIC_SOCIAL_DISCORD_URL=$NEXT_PUBLIC_SOCIAL_DISCORD_URL \
    NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL=$NEXT_PUBLIC_SOCIAL_INSTAGRAM_URL \
    NEXT_PUBLIC_SOCIAL_X_URL=$NEXT_PUBLIC_SOCIAL_X_URL \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------- 3. Runtime ----------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

# Standalone server + static assets + public files
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/en || exit 1

CMD ["node", "server.js"]
