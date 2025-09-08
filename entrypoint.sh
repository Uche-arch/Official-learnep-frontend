#!/bin/sh
set -e

# This function loads environment variables from a given file.
load_env_file() {
  if [ -f "$1" ]; then
    echo "Loading environment variables from $1"
    # shellcheck disable=SC1090
    . "$1"
  else
    echo "WARNING: Environment file $1 not found."
  fi
}

# This function fetches secrets from AWS and caches them.
fetch_and_load_secrets() {
  echo "Fetching secrets from AWS Secrets Manager..."
  CACHE_FILE="/tmp/aws_secrets_cache.env"

  # Check for cached secrets first.
  if [ -f "$CACHE_FILE" ]; then
    echo "Using cached secrets from $CACHE_FILE"
    load_env_file "$CACHE_FILE"
  else
    if [ -z "$AWS_SECRET_NAME" ]; then
      echo "ERROR: AWS_SECRET_NAME not set." >&2
      exit 1
    fi

    SECRETS_JSON=$(aws secretsmanager get-secret-value \
      --secret-id "$AWS_SECRET_NAME" \
      --query SecretString \
      --output text 2>/dev/null || true)

    if [ -z "$SECRETS_JSON" ]; then
      echo "ERROR: Failed to fetch secrets from AWS Secrets Manager." >&2
      exit 1
    fi

    # Convert the JSON to KEY=VALUE format and save to the cache file.
    echo "$SECRETS_JSON" | jq -r 'to_entries|map("\(.key)=\(.value|tostring)")|.[]' > "$CACHE_FILE"
    chmod 600 "$CACHE_FILE"
    load_env_file "$CACHE_FILE"
  fi
}

# ======================================================
# Update CA-Certificate
# ======================================================
if [ "$NODE_ENV" = "development" ]; then
  if [ -f /usr/local/share/ca-certificates/rootCA.pem ]; then
    export NODE_EXTRA_CA_CERTS=/usr/local/share/ca-certificates/rootCA.pem
    echo "Using mkcert rootCA.pem for Node.js (development only)"
  else
    echo "No mkcert rootCA.pem found. Skipping."
  fi
fi

# ======================================================
# Main Logic
# ======================================================

# Check if a custom command is provided.
if [ "$#" -gt 0 ]; then
  fetch_and_load_secrets
  exec "$@"
fi

# If no custom command is provided, fall back to the default behavior based on NODE_ENV.
if [ "$NODE_ENV" = "development" ]; then
  # For development, just load the local .env file and run the dev server.
  if [ -f ".env" ]; then
    load_env_file ".env"
  fi
  exec npm run dev
else
  # For production, fetch secrets and start the application.
  fetch_and_load_secrets
  exec npm run start
fi
