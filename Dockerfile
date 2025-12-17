################################
# Base deps
################################
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache bash curl jq libc6-compat python3 py3-pip ca-certificates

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
FROM node:20-alpine AS production

ARG NEXT_PUBLIC_HOST_NAME
ARG NEXT_PUBLIC_API_URL

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_HOST_NAME=$NEXT_PUBLIC_HOST_NAME
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN apk add --no-cache aws-cli jq

RUN addgroup -g 10000 nextjs && adduser -u 10000 -G nextjs -S nextjs

COPY --chown=nextjs:nextjs package*.json ./
RUN npm ci --omit=dev && npm install typescript

COPY --from=build --chown=nextjs:nextjs /app/.next ./.next
COPY --from=build --chown=nextjs:nextjs /app/public ./public
COPY --from=build --chown=nextjs:nextjs /app/package.json ./package.json
COPY --from=build --chown=nextjs:nextjs /app/next.config.ts ./next.config.ts

COPY --chmod=0755 entrypoint.sh /entrypoint.sh
USER nextjs

ENTRYPOINT ["/entrypoint.sh"]
