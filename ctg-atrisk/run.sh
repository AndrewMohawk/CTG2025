#!/bin/bash

# Colors for better readability
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to show usage
show_usage() {
  echo -e "${BLUE}CTG At Risk Tracker - Docker Environment Runner${NC}"
  echo ""
  echo "Usage: ./run.sh [environment] [command]"
  echo ""
  echo "Environments:"
  echo "  dev         Development environment (default)"
  echo "  prod        Production environment"
  echo ""
  echo "Commands:"
  echo "  up          Start containers (default)"
  echo "  down        Stop and remove containers"
  echo "  build       Rebuild containers"
  echo "  logs        View container logs"
  echo "  restart     Restart containers"
  echo ""
  echo "Examples:"
  echo "  ./run.sh dev up        Start development environment"
  echo "  ./run.sh prod up       Start production environment"
  echo "  ./run.sh prod down     Stop production environment"
  echo "  ./run.sh dev build     Rebuild development environment"
}

# Default values
ENVIRONMENT="dev"
COMMAND="up"

# Parse arguments
if [ "$1" == "dev" ] || [ "$1" == "prod" ]; then
  ENVIRONMENT=$1
  if [ "$2" != "" ]; then
    COMMAND=$2
  fi
elif [ "$1" == "help" ] || [ "$1" == "--help" ] || [ "$1" == "-h" ]; then
  show_usage
  exit 0
elif [ "$1" != "" ]; then
  COMMAND=$1
fi

# Set environment-specific variables
if [ "$ENVIRONMENT" == "dev" ]; then
  COMPOSE_FILE="docker-compose.yml"
  ENV_NAME="Development"
else
  COMPOSE_FILE="docker-compose.production.yml"
  ENV_NAME="Production"
fi

# Execute the appropriate command
case $COMMAND in
  up)
    echo -e "${GREEN}Starting $ENV_NAME environment...${NC}"
    docker-compose -f $COMPOSE_FILE up -d
    ;;
  down)
    echo -e "${RED}Stopping $ENV_NAME environment...${NC}"
    docker-compose -f $COMPOSE_FILE down
    ;;
  build)
    echo -e "${BLUE}Building $ENV_NAME environment...${NC}"
    docker-compose -f $COMPOSE_FILE build --no-cache
    ;;
  logs)
    echo -e "${BLUE}Showing logs for $ENV_NAME environment...${NC}"
    docker-compose -f $COMPOSE_FILE logs -f
    ;;
  restart)
    echo -e "${BLUE}Restarting $ENV_NAME environment...${NC}"
    docker-compose -f $COMPOSE_FILE restart
    ;;
  *)
    echo -e "${RED}Unknown command: $COMMAND${NC}"
    show_usage
    exit 1
    ;;
esac

if [ "$COMMAND" == "up" ]; then
  echo -e "${GREEN}$ENV_NAME environment is now running${NC}"
  echo -e "Access at https://ctg-atrisk.andrewmohawk.xyz"
  echo -e "Use './run.sh $ENVIRONMENT logs' to see logs"
fi 