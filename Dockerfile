# Multi-stage build for Coolify/Docker deployment (replaces Netlify's build pipeline).
# Requires next.config.ts `output: "standalone"`. The site needs no environment variables.
# Next 15 ships sharp as an optional dependency and traces it into standalone/,
# so next/image optimization works without adding it to package.json.

FROM node:22-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
WORKDIR /app
# The droplet has 4 GB RAM + 2 GB swap; give the build worker explicit heap headroom.
ENV NODE_OPTIONS=--max-old-space-size=3072
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000

# standalone/ omits public/ and .next/static by design; copy them alongside server.js.
# Owned by `node` so the image optimizer can write its cache under .next/cache.
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node

EXPOSE 3000
# Node-native healthcheck: the slim image ships no curl/wget, and Coolify's generated
# probe depends on one of them, so an image-defined HEALTHCHECK takes precedence instead.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.js"]
