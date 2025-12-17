#!/bin/sh
set -e

# ======================================================
# Update CA-Certificate (Specific to mkcert/Node.js Dev)
# ======================================================

# This function configures Node.js to trust the local development CA
setup_dev_certs() {
  if [ "$NODE_ENV" = "development" ]; then
    cert_path="/usr/local/share/ca-certificates/rootCA.pem"

    echo "Checking for Development CA Certificate..."

    if [ -f "$cert_path" ]; then
      # Export the path so Node.js automatically trusts the certificate.
      export NODE_EXTRA_CA_CERTS="$cert_path"
      echo "Using mkcert rootCA.pem for Node.js (development only)"
    else
      echo "No mkcert rootCA.pem found at $cert_path. Skipping extra CA setup."
    fi
  fi
}

# ======================================================
# Main Execution Logic
# ======================================================

# Setup development certificates (only runs if NODE_ENV=development)
setup_dev_certs

# Check if a custom command is provided.
if [ "$#" -gt 0 ]; then
  # shellcheck disable=SC2145
  echo "Executing custom command: $@"
  exec "$@"
fi

if [ "$NODE_ENV" = "development" ]; then
  echo "Starting application in DEVELOPMENT mode."
  exec npm run dev
else
  echo "Starting application in PRODUCTION mode using Standalone mode."

  if [ -f "server.js" ]; then
    exec node server.js
  else
    echo "Error: server.js not found. Did the standalone build fail?"
    exit 1
  fi
fi
