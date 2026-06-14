#!/usr/bin/env bash
set -e

BOLD='\033[1m'
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BOLD}========================================${NC}"
echo -e "${BOLD} Relic Digital Twin System - Start      ${NC}"
echo -e "${BOLD}========================================${NC}"
echo ""

cd "$(dirname "$0")"

if ! command -v docker &> /dev/null; then
    echo -e "${RED}[ERROR] Docker not found. Please install Docker first.${NC}"
    exit 1
fi

if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
elif command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
else
    echo -e "${RED}[ERROR] Docker Compose not installed.${NC}"
    exit 1
fi

echo -e "${GREEN}[1/6]${NC} Preparing directories..."
mkdir -p backend/data backend/uploads nginx/lua
echo -e "${GREEN}OK${NC}"
echo ""

echo -e "${GREEN}[2/6]${NC} Cleaning previous containers..."
$COMPOSE_CMD down --remove-orphans 2>/dev/null || true
echo -e "${GREEN}OK${NC}"
echo ""

echo -e "${GREEN}[3/6]${NC} Building backend image..."
$COMPOSE_CMD build --no-cache backend
echo -e "${GREEN}OK - backend build complete${NC}"
echo ""

echo -e "${GREEN}[4/6]${NC} Starting Redis with ReJSON module..."
$COMPOSE_CMD up -d redis
echo "Waiting for Redis..."
for i in {1..20}; do
    if docker exec relic-redis redis-cli ping 2>/dev/null | grep -q "PONG"; then
        echo -e "${GREEN}OK - Redis is ready (${i}s)${NC}"
        break
    fi
    sleep 1
done
echo ""

echo -e "${GREEN}[5/6]${NC} Starting backend and Nginx..."
$COMPOSE_CMD up -d backend nginx
echo "Waiting for backend health..."
MAX=40
count=0
while [ $count -lt $MAX ]; do
    STATUS=$(docker inspect --format='{{.State.Health.Status}}' relic-backend 2>/dev/null || echo "starting")
    if [ "$STATUS" = "healthy" ]; then
        echo -e "${GREEN}OK - Backend healthy after ${count}s${NC}"
        break
    fi
    sleep 2
    count=$((count+2))
done
if [ $count -ge $MAX ]; then
    echo -e "${YELLOW}[WARN] Backend health timeout, continuing...${NC}"
fi
echo ""

echo -e "${GREEN}[6/6]${NC} System verification..."
if curl -s http://localhost/api/health >/dev/null 2>&1; then
    echo -e "${GREEN}OK - System accessible via http://localhost${NC}"
else
    echo -e "${YELLOW}[INFO] Nginx may still be starting...${NC}"
fi
echo ""

echo -e "${BOLD}========================================${NC}"
echo -e "${GREEN}${BOLD}  STARTUP COMPLETE${NC}"
echo -e "${BOLD}========================================${NC}"
echo ""
echo -e "  Web UI:        ${GREEN}http://localhost${NC}"
echo -e "  Backend API:   http://localhost:8080"
echo -e "  Redis:         localhost:6379"
echo ""
echo -e "  Default accounts:"
echo -e "    admin    / 123456   (System Admin)"
echo -e "    curator  / 123456   (Curator)"
echo -e "    restorer / 123456   (Restorer)"
echo -e "    viewer   / 123456   (Viewer)"
echo ""
echo -e "  Stop:          ./stop.sh"
echo -e "  View logs:     docker compose logs -f"
echo ""
