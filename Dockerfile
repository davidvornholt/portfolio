# syntax=docker/dockerfile:1

# ---- deps (all) ----
FROM docker.io/oven/bun:1.4.5-alpine AS deps
WORKDIR /app

COPY package.json bun.lock ./
COPY apps/web/package.json ./apps/web/package.json
COPY packages/a11y-testing/package.json ./packages/a11y-testing/package.json
COPY packages/browser-testing/package.json ./packages/browser-testing/package.json
COPY packages/typescript-config/package.json ./packages/typescript-config/package.json
COPY packages/ui/package.json ./packages/ui/package.json
RUN bun install --frozen-lockfile

# ---- build ----
FROM docker.io/oven/bun:1.4.5-alpine AS builder
WORKDIR /app

# Bun's isolated workspace linker places resolution symlinks beside each
# workspace manifest, so preserve the complete installed workspace layout.
COPY --from=deps /app ./
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
RUN bun run build

# ---- deps (production only) ----
FROM docker.io/oven/bun:1.4.5-alpine AS prod-deps
WORKDIR /app

COPY package.json bun.lock ./
COPY apps/web/package.json ./apps/web/package.json
COPY packages/a11y-testing/package.json ./packages/a11y-testing/package.json
COPY packages/browser-testing/package.json ./packages/browser-testing/package.json
COPY packages/typescript-config/package.json ./packages/typescript-config/package.json
COPY packages/ui/package.json ./packages/ui/package.json
RUN bun install --frozen-lockfile --production

# ---- runtime ----
FROM docker.io/oven/bun:1.4.5-alpine AS runner
WORKDIR /app/apps/web

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Minimal HTTP client for HEALTHCHECK probes
RUN apk add --no-cache curl

# Create a non-root user
RUN addgroup -S app && adduser -S app -G app

COPY --chown=app:app --from=prod-deps /app/node_modules /app/node_modules
COPY --chown=app:app --from=prod-deps /app/apps/web/node_modules ./node_modules
COPY --chown=app:app --from=builder /app/apps/web/public ./public
COPY --chown=app:app --from=builder /app/apps/web/.next ./.next
COPY --chown=app:app --from=builder /app/apps/web/next.config.ts ./next.config.ts
COPY --chown=app:app --from=builder /app/apps/web/package.json ./package.json

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
	CMD curl -fsS "http://127.0.0.1:${PORT}/" >/dev/null || exit 1

USER app

CMD ["bun", "run", "start"]
