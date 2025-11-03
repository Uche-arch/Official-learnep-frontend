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
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create a non-root user and switch to it.
RUN addgroup -g 1000 nextjs && adduser -u 1000 -G nextjs -S nextjs
# Ensure all files are owned by the new user
RUN chown -R nextjs:nextjs /app
# Set the user for the runtime process
USER nextjs
# -------------------------------------

# AWS CLI + jq for entrypoint
RUN apk add --no-cache aws-cli jq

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
