#!/bin/bash

# Colors for better readability
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting production environment...${NC}"

# Build and start the production environment
docker compose -f docker-compose.production.yml down
docker compose -f docker-compose.production.yml build
docker compose -f docker-compose.production.yml up -d

echo -e "${GREEN}Production environment is now running${NC}"
echo -e "Access at https://ctg-atrisk.andrewmohawk.xyz"
echo -e "View logs with: docker compose -f docker-compose.production.yml logs -f" 