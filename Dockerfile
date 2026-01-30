################################
# Base stage
################################
FROM node:20-bookworm-slim AS base
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    jq \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p .next/cache && chmod -R 777 .next/cache

COPY package*.json ./

################################
# Development stage
################################
FROM base AS development
ENV NODE_ENV=development
RUN npm ci

COPY . .

COPY --chmod=0755 entrypoint.sh /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]

################################
# Build stage
################################
FROM base AS build
RUN npm ci
COPY . .
RUN npm run build

################################
# Production stage
################################
FROM base AS production

ARG NEXT_PUBLIC_HOST_NAME
ARG NEXT_PUBLIC_API_URL

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_HOST_NAME=$NEXT_PUBLIC_HOST_NAME
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN groupadd -g 10000 nextjs && \
    useradd -u 10000 -g nextjs -s /bin/sh -m nextjs && \
    mkdir -p .next/cache && \
    chown -R nextjs:nextjs /app

COPY --from=build --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nextjs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nextjs /app/public ./public

COPY --from=build --chown=nextjs:nextjs --chmod=0755 /app/entrypoint.sh /entrypoint.sh

USER nextjs

ENV PORT=3000
EXPOSE 3000

ENTRYPOINT ["/entrypoint.sh"]
