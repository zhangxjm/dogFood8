#!/bin/bash
set -e

echo "============================================"
echo "  Digital Twin Port System - Start Script"
echo "============================================"
echo ""

cd "$(dirname "$0")"

echo "[1/6] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found. Please install Node.js 18+"
    exit 1
fi
echo "OK Node.js version: $(node --version)"
echo ""

echo "[2/6] Checking Docker (optional for Redis)..."
if command -v docker &> /dev/null; then
    echo "OK Docker version: $(docker --version)"
    DOCKER_OK=1
else
    echo "WARN Docker not found, Redis Cluster will run in fallback mode"
    DOCKER_OK=0
fi
echo ""

if [ "$DOCKER_OK" = "1" ]; then
    echo "[3/6] Starting Redis Cluster containers..."
    docker-compose up -d
    sleep 3
    echo "OK Redis containers started"
else
    echo "[3/6] Skipping Redis Cluster (Docker not available)"
fi
echo ""

echo "[4/6] Installing dependencies..."
if [ ! -d "node_modules" ]; then
    npm install --no-audit --no-fund
fi

if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    (cd backend && npm install --no-audit --no-fund)
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    (cd frontend && npm install --no-audit --no-fund)
fi
echo "OK Dependencies installed"
echo ""

echo "[5/6] Initializing database..."
if [ ! -f "backend/data/port.db" ]; then
    (cd backend && npx ts-node src/database/init-data.ts)
else
    echo "OK Database already exists"
fi
echo ""

echo "[6/6] Starting services..."
echo "============================================"
echo "  Backend API:      http://localhost:3000"
echo "  Frontend Web:     http://localhost:5173"
echo "  WebSocket:        ws://localhost:3000"
echo "  Redis Cluster:    localhost:6379, 6380, 6381"
echo "============================================"
echo ""

echo "Starting backend..."
(cd backend && npm run start:dev) &
BACKEND_PID=$!
sleep 3

echo "Starting frontend..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!

echo ""
echo "Services started! Open http://localhost:5173"
echo "Press Ctrl+C to stop"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" SIGINT SIGTERM
wait
