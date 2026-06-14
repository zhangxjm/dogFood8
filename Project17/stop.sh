#!/usr/bin/env bash
set -e

BOLD='\033[1m'
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${BOLD}========================================${NC}"
echo -e "${BOLD} Relic Digital Twin System - Stop       ${NC}"
echo -e "${BOLD}========================================${NC}"
echo ""

cd "$(dirname "$0")"

if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
else
    COMPOSE_CMD="docker-compose"
fi

echo "Stopping all services..."
$COMPOSE_CMD down

echo ""
echo -e "${GREEN}All services stopped.${NC}"
echo "To remove data volumes too: docker compose down -v"
echo ""
