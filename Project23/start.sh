#!/bin/bash
echo "========================================"
echo "Railway Signal Monitoring System"
echo "Startup Script"
echo "========================================"
echo ""

echo "[1/3] Checking Docker containers..."
docker-compose ps >/dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Docker is not running. Starting Docker containers..."
    docker-compose up -d
    echo "Waiting for services to be ready..."
    sleep 30
else
    echo "Docker containers are running."
fi

echo ""
echo "[2/3] Checking Go dependencies..."
if [ ! -f "go.sum" ]; then
    echo "Downloading Go dependencies..."
    go mod download
    echo "Dependencies downloaded."
else
    echo "Dependencies already exist."
fi

echo ""
echo "[3/3] Starting backend server..."
echo ""
echo "========================================"
echo "System starting..."
echo "Web Interface: http://localhost:3000"
echo "RQLite HTTP API: http://localhost:4001"
echo "GeoServer: http://localhost:8080/geoserver"
echo "========================================"
echo ""

export PORT=3000
export DB_PATH=./data/signal_monitor.db

go run main.go
