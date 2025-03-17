#!/bin/bash

# Script to deploy the CTG At Risk Tracker in development mode

# Make script exit if any command fails
set -e

echo "🚀 Deploying CTG At Risk Tracker in development mode..."

# Pull latest changes if in git repository
if [ -d .git ]; then
  echo "📥 Pulling latest changes..."
  git pull
fi

# Build and start the Docker containers
echo "🏗️ Building and starting Docker container in development mode..."
docker compose build
docker compose up -d

echo "✅ Development environment is running at https://ctg-atrisk.andrewmohawk.xyz"
echo "   Any changes to the 'src' directory will be automatically reloaded!"
echo ""
echo "📋 To view logs: docker compose logs -f ctg-atrisk" 