#!/bin/bash

# Colors for better readability
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting development environment...${NC}"

# Build and start the development environment
docker compose down
docker compose build
docker compose up -d

echo -e "${GREEN}Development environment is now running${NC}"
echo -e "Access at https://ctg-atrisk.andrewmohawk.xyz"
echo -e "View logs with: docker compose logs -f" 