# Default environment detection
# If ENV is not set, check for .env file to assume DEV, otherwise assume PROD
ENV ?= $(shell [ -f .env ] && echo dev || echo prod)

# Create network based on environment
NETWORK_NAME ?= $(shell [ -f .env ] && echo lms_dev_network || echo lms_network)

# Compose command (switches based on environment)
COMPOSE_FILE := -f docker-compose.dev.yml

define ensure_network
	@if ! docker network inspect $(NETWORK_NAME) >/dev/null 2>&1; then \
		echo "Creating network $(NETWORK_NAME)..."; \
		docker network create $(NETWORK_NAME); \
	fi
endef

.PHONY: up down logs sh bash restart ps run

up:
	$(call ensure_network)
	docker compose $(COMPOSE_FILE) up -d --build

down:
	docker compose $(COMPOSE_FILE) down

build:
	docker compose $(COMPOSE_FILE) build

logs:
	docker compose $(COMPOSE_FILE) logs -f

sh:
	docker compose $(COMPOSE_FILE) exec nextjs sh

bash:
	docker compose $(COMPOSE_FILE) exec nextjs bash

restart: down up

ps:
	docker compose $(COMPOSE_FILE) ps

run:
	docker compose $(COMPOSE_FILE) run --rm nextjs $(CMD)

prune:
	docker system prune -af --volumes