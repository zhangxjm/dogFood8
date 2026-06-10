#!/bin/bash

set -e

echo "========================================"
echo "  Edge Gateway Management System"
echo "========================================"
echo ""

if ! command -v go &> /dev/null; then
    echo "[ERROR] Go is not installed or not in PATH"
    echo "Please install Go 1.21+ from https://golang.org/dl/"
    exit 1
fi

echo "[INFO] Go detected: $(go version)"
echo ""

if [ ! -d "data" ]; then
    echo "[INFO] Creating data directories..."
    mkdir -p data/cache
    mkdir -p data/offline_queue
fi

if [ ! -f "go.sum" ]; then
    echo "[INFO] Downloading Go dependencies..."
    go mod tidy
    if [ $? -ne 0 ]; then
        echo "[ERROR] Failed to download dependencies"
        exit 1
    fi
fi

echo ""
echo "[INFO] Building application..."
go build -o edge-gateway-server ./cmd/server
if [ $? -ne 0 ]; then
    echo "[ERROR] Build failed"
    exit 1
fi

chmod +x edge-gateway-server

echo ""
echo "========================================"
echo "  Starting Edge Gateway Server"
echo "  Web UI: http://localhost:8080"
echo "  Press Ctrl+C to stop"
echo "========================================"
echo ""

export SERVER_PORT=8080
export DATABASE_PATH=./data/edge_gateway.db
export CACHE_DIR=./data/cache
export ETCD_ENDPOINTS=localhost:2379

./edge-gateway-server
