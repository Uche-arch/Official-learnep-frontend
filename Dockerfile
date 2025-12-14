################################
# Base deps
################################
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache bash curl jq libc6-compat python3 py3-pip ca-certificates

COPY package*.json ./

################################
# Dev stage
################################
FROM base AS development
ENV NODE_ENV=development
RUN npm ci
COPY . .
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

################################
# Build stage
################################
FROM base AS build
# Install all deps (dev + prod) for building
RUN npm ci
COPY . .
RUN npm run build

################################
# Production stage
################################
FROM node:20-alpine AS production

# Receive the values passed from docker-compose.yml args
ARG NEXT_PUBLIC_HOST_NAME
ARG NEXT_PUBLIC_API_URL

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_HOST_NAME=$NEXT_PUBLIC_HOST_NAME
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Install system dependencies (AWS CLI + jq)
RUN apk add --no-cache aws-cli jq

# Create the non-root user
RUN addgroup -g 10000 nextjs && adduser -u 10000 -G nextjs -S nextjs

# Ensure all files are owned by the new user
RUN chown -R nextjs:nextjs /app

# Switch to the non-root user
USER nextjs

# Install only production deps
COPY package*.json ./
RUN npm ci --omit=dev

# Copy only the necessary build output & static files
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/next.config.ts ./next.config.ts

# Entrypoint
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
