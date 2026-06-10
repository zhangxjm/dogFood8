#!/bin/bash

set -e

echo "========================================"
echo "  Edge Gateway - Docker Compose Start"
echo "========================================"
echo ""

if ! command -v docker &> /dev/null; then
    echo "[ERROR] Docker is not installed or not in PATH"
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "[ERROR] Docker Compose is not installed"
    exit 1
fi

echo "[INFO] Docker detected: $(docker --version)"
echo ""

mkdir -p data/cache
mkdir -p data/offline_queue

echo "[INFO] Building and starting services..."
echo ""

if docker compose version &> /dev/null; then
    docker compose up -d --build
else
    docker-compose up -d --build
fi

echo ""
echo "========================================"
echo "  Services Started Successfully"
echo "========================================"
echo ""
echo "  Edge Gateway UI:  http://localhost:8080"
echo "  ETCD Client Port:  localhost:2379"
echo ""
echo "  To view logs:    docker compose logs -f"
echo "  To stop:         docker compose down"
echo "========================================"
