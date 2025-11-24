# --- Configuration Variables ---
PROJECT_NAME := FrontendStack
DOMAIN_NAME := learnep.com

# --- Environment Variables ---
AWS_PROFILE ?= dev-profile
CDK_DEFAULT_REGION ?= us-east-1
CDK_DEFAULT_ACCOUNT ?= $(shell aws sts get-caller-identity --query Account --output text --profile $(AWS_PROFILE))

# --- CDK Command Helper ---
CDK := . .venv/bin/activate && \
	AWS_PROFILE=$(AWS_PROFILE) \
	CDK_DEFAULT_REGION=$(CDK_DEFAULT_REGION) \
	CDK_DEFAULT_ACCOUNT=$(CDK_DEFAULT_ACCOUNT) \
	cdk

# --- Targets ---
.PHONY: all setup bootstrap synth deploy diff destroy clean test

all: deploy

setup:
	@echo "--- Setting up Python environment..."
	test -d .venv || python3 -m venv .venv; \
	. .venv/bin/activate; \
	pip install -r requirements.txt

bootstrap: setup
	@echo "--- Bootstrapping AWS environment with profile: $(AWS_PROFILE)..."
	$(CDK) bootstrap

synth: setup
	@echo "--- Synthesizing stack..."
	$(CDK) synth --context domain_name=${DOMAIN_NAME}

diff: setup
	@echo "--- Showing deployment differences..."
	$(CDK) diff --context domain_name=${DOMAIN_NAME}

deploy: synth
	@echo "--- Deploying ${PROJECT_NAME}..."
	$(CDK) deploy ${PROJECT_NAME} --context domain_name=${DOMAIN_NAME} --require-approval never

destroy: setup
	@echo "--- WARNING: Destroying ${PROJECT_NAME} stack! ---"
	$(CDK) destroy ${PROJECT_NAME}

clean:
	@echo "--- Removing virtual environment (.venv)..."
	rm -rf .venv

test:
	@echo "--- Running unit tests..."
	. .venv/bin/activate; \
	pytest
