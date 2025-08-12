FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache bash curl jq

# Install deps (cached if package.json unchanged)
COPY package.json package-lock.json* ./

# Install all deps for dev build
RUN npm ci

COPY . .

COPY ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh


# -----------------------
# Development stage
# -----------------------
FROM base AS development
ENV NODE_ENV=development
CMD ["bash", "/entrypoint.sh"]


# -----------------------
# Build stage
# -----------------------
FROM node:20-alpine AS build
WORKDIR /app
RUN apk add --no-cache bash curl jq

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

COPY . .
RUN npm run build


# -----------------------
# Production stage
# -----------------------
FROM node:20-alpine AS production
WORKDIR /app
RUN apk add --no-cache bash curl jq

# Copy built app + node_modules from build
COPY --from=build /app ./

COPY ./entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENV NODE_ENV=production
CMD ["bash", "/entrypoint.sh"]
