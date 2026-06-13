#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "========================================"
echo "  Industrial Digital Twin CNC Machine"
echo "  Operation and Maintenance System"
echo "  Startup Script"
echo "========================================"
echo

if command -v docker &> /dev/null; then
    echo "[1/3] Starting NATS message queue via Docker..."
    docker compose -f "$SCRIPT_DIR/docker-compose.yml" up -d 2>/dev/null || \
        docker-compose -f "$SCRIPT_DIR/docker-compose.yml" up -d 2>/dev/null || \
        echo "[WARN] Docker compose failed. System will run in standalone mode."
    echo "[NATS] Waiting for NATS to be ready..."
    sleep 5
else
    echo "[WARN] Docker not found, skipping NATS container startup."
    echo "[WARN] System will run in standalone mode without NATS."
fi

echo "[2/3] Building Go application..."
go build -o digital-twin .
echo "[Build] Success."

echo "[3/3] Starting system..."
echo
echo "========================================"
echo "  System Ports:"
echo "    - Web UI:    http://localhost:8080"
echo "    - NATS:      tcp://localhost:4222"
echo "    - NATS Mon:  http://localhost:8222"
echo "========================================"
echo

./digital-twin serve
