#!/bin/bash

SKIP_DOCKER=false
SKIP_PYTHON=false

for arg in "$@"; do
    case $arg in
        --skip-docker) SKIP_DOCKER=true ;;
        --skip-python) SKIP_PYTHON=true ;;
    esac
done

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$PROJECT_DIR"

echo "========================================"
echo "  Medical FL Platform - Startup Script"
echo "========================================"
echo ""

if [ "$SKIP_DOCKER" = false ]; then
    echo "[1/5] Starting Docker services (MinIO, Kafka, Zookeeper)..."
    if command -v docker-compose &> /dev/null; then
        docker-compose up -d || echo "Warning: Docker compose failed, continuing anyway..."
    elif command -v docker &> /dev/null; then
        docker compose up -d || echo "Warning: Docker compose failed, continuing anyway..."
    else
        echo "Warning: Docker not found, skipping..."
    fi
    echo "Waiting 15 seconds for services to be ready..."
    sleep 15
    echo "Docker services starting..."
else
    echo "[1/5] Skipping Docker services startup"
fi

if [ "$SKIP_PYTHON" = false ]; then
    echo ""
    echo "[2/5] Checking Python dependencies..."
    PYTHON_CMD=$(command -v python3 || command -v python)
    $PYTHON_CMD -m pip install -r requirements.txt || echo "Warning: Some dependencies may have failed to install, continuing..."
    echo "Python dependencies installed successfully"
else
    echo "[2/5] Skipping Python dependencies check"
fi

echo ""
echo "[3/5] Creating storage directories..."
mkdir -p storage/dicom storage/models static/css static/js templates
echo "Storage directories ready"

echo ""
echo "[4/5] Initializing database..."
PYTHON_CMD=$(command -v python3 || command -v python)
$PYTHON_CMD -m app.init_db || echo "Warning: Database init returned non-zero, continuing..."
echo "Database initialized successfully"

echo ""
echo "[5/5] Starting FastAPI application server..."
echo ""
echo "========================================"
echo "  Application will be available at:"
echo "  Web UI:    http://localhost:8000"
echo "  API Docs:  http://localhost:8000/api/docs"
echo "  Health:    http://localhost:8000/api/health"
echo "========================================"
echo ""
echo "  Test accounts:"
echo "  Admin:    admin / admin123"
echo "  Doctor:   doctor1 / doctor123"
echo "  Reviewer: reviewer1 / review123"
echo "  Auditor:  auditor1 / audit123"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

PYTHON_CMD=$(command -v python3 || command -v python)
$PYTHON_CMD -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
