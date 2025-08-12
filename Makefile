# Default environment detection
# If ENV is not set, check for .env file to assume DEV, otherwise assume PROD
ENV ?= $(shell [ -f .env ] && echo dev || echo prod)

COMPOSE_FILE := -f docker-compose.$(ENV).yml
NETWORK_NAME := app_network

define ensure_network
	@if ! docker network inspect $(NETWORK_NAME) >/dev/null 2>&1; then \
		echo "Creating network $(NETWORK_NAME)..."; \
		docker network create $(NETWORK_NAME); \
	fi
endef

.PHONY: up down logs sh bash restart ps run

up:
	$(call ensure_network)
	docker compose $(COMPOSE_FILE) up --build

down:
	docker compose $(COMPOSE_FILE) down

logs:
	docker compose $(COMPOSE_FILE) logs -f

sh:
	docker compose $(COMPOSE_FILE) exec nextjs sh

bash:
	docker compose $(COMPOSE_FILE) exec nextjs bash

restart:
	docker compose $(COMPOSE_FILE) restart

ps:
	docker compose $(COMPOSE_FILE) ps

run:
	docker compose $(COMPOSE_FILE) run --rm nextjs $(CMD)
