#!/bin/sh
set -e

load_env_file() {
  if [ -f "$1" ]; then
    echo "[Entrypoint] Loading env from $1"
    export "$(grep -v '^#' "$1" | xargs)"
  else
    echo "[Entrypoint] WARNING: Env file $1 not found."
  fi
}

if [ "$NODE_ENV" = "development" ]; then
  load_env_file ".env"
  exec npm run dev

else
  echo "[Entrypoint] Fetching secrets from AWS Secrets Manager..."
  CACHE_FILE="/tmp/aws_secrets_cache.env"

  if [ -f "$CACHE_FILE" ]; then
    echo "[Entrypoint] Using cached secrets from $CACHE_FILE"
    load_env_file "$CACHE_FILE"
  else
    if [ -z "$AWS_SECRET_NAME" ]; then
      echo "[Entrypoint] ERROR: AWS_SECRET_NAME not set."
      exit 1
    fi

    SECRETS_JSON=$(aws secretsmanager get-secret-value \
      --secret-id "$AWS_SECRET_NAME" \
      --query SecretString \
      --output text 2>/dev/null || true)

    if [ -z "$SECRETS_JSON" ]; then
      echo "[Entrypoint] ERROR: Failed to fetch secrets from AWS Secrets Manager."
      exit 1
    fi

    echo "$SECRETS_JSON" | jq -r 'to_entries|map("\(.key)=\(.value|tostring)")|.[]' > "$CACHE_FILE"
    chmod 600 "$CACHE_FILE"
    load_env_file "$CACHE_FILE"
  fi

  exec npm run start
fi

exec "$@"
