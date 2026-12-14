# The site and its API as two images, for docker-compose.prod.yml:
#   docker build --target web .      the Next.js site, as a standalone server
#   docker build --target server .   the Express API, which migrates the database as it starts
FROM node:24-bookworm-slim AS base
# Prisma's migration engine needs OpenSSL.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
RUN corepack enable
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/server/package.json apps/server/

# ---- The site ----
FROM base AS build-web
RUN pnpm install --frozen-lockfile --filter web
COPY apps/web apps/web
# Where the site proxies /api/*. Next.js fixes its rewrites at build time.
ARG API_ORIGIN=http://server:4000
# Visit counting (README, Analytics): both empty means no tracker.
ARG ANALYTICS_ORIGIN=
ARG NEXT_PUBLIC_UMAMI_WEBSITE_ID=
ENV API_ORIGIN=$API_ORIGIN NEXT_OUTPUT=standalone \
    ANALYTICS_ORIGIN=$ANALYTICS_ORIGIN NEXT_PUBLIC_UMAMI_WEBSITE_ID=$NEXT_PUBLIC_UMAMI_WEBSITE_ID
RUN pnpm --filter web build

FROM node:24-bookworm-slim AS web
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build-web /repo/apps/web/.next/standalone ./
COPY --from=build-web /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=build-web /repo/apps/web/public ./apps/web/public
# The demos' Python sources and the changelog, which pages read.
COPY --from=build-web /repo/apps/web/spidder ./apps/web/spidder
WORKDIR /app/apps/web
USER node
EXPOSE 3000
CMD ["node", "server.js"]

# ---- The API ----
FROM base AS server
RUN pnpm install --frozen-lockfile --filter server
COPY apps/server apps/server
# prisma.config.ts asks for DATABASE_URL; generating the client doesn't connect.
RUN DATABASE_URL=postgresql://build@localhost/build pnpm --filter server build
WORKDIR /repo/apps/server
ENV NODE_ENV=production
USER node
EXPOSE 4000
# Apply any new migration, then serve.
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && exec node dist/index.js"]
