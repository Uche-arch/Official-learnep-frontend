#!/bin/sh
set -e

load_env_file() {
  if [ -f "$1" ]; then
    echo "Loading env from $1"
    set -a
    # shellcheck disable=SC1090
    . "$1"
    set +a
  else
    echo "WARNING: Env file $1 not found."
  fi
}

# Load env before echoing
if [ -f ".env" ]; then
  load_env_file ".env"
fi

echo "Entrypoint starting in ${NODE_ENV:-unknown} mode..."

if [ "$NODE_ENV" = "development" ]; then
  exec npm run dev

else
  echo "Fetching secrets from AWS Secrets Manager..."
  CACHE_FILE="/tmp/aws_secrets_cache.env"

  if [ -f "$CACHE_FILE" ]; then
    echo "Using cached secrets from $CACHE_FILE"
    load_env_file "$CACHE_FILE"
  else
    if [ -z "$AWS_SECRET_NAME" ]; then
      echo "ERROR: AWS_SECRET_NAME not set."
      exit 1
    fi

    SECRETS_JSON=$(aws secretsmanager get-secret-value \
      --secret-id "$AWS_SECRET_NAME" \
      --query SecretString \
      --output text 2>/dev/null || true)

    if [ -z "$SECRETS_JSON" ]; then
      echo "ERROR: Failed to fetch secrets from AWS Secrets Manager."
      exit 1
    fi

    echo "$SECRETS_JSON" | jq -r 'to_entries|map("\(.key)=\(.value|tostring)")|.[]' > "$CACHE_FILE"
    chmod 600 "$CACHE_FILE"
    load_env_file "$CACHE_FILE"
  fi

  exec npm run start
fi

exec "$@"
