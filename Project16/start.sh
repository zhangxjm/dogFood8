#!/bin/bash

echo "============================================================"
echo "Emergency Command Big Data Platform - Startup Script"
echo "============================================================"
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
BACKEND_APP_DIR="$BACKEND_DIR/app"
REQUIREMENTS_FILE="$BACKEND_DIR/requirements.txt"
HOST="0.0.0.0"
PORT="8000"

if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "[ERROR] Python not found. Please install Python 3.9+ first."
    exit 1
fi

PYTHON_CMD=$(command -v python3 || command -v python)
PIP_CMD="$PYTHON_CMD -m pip"

echo "[1/6] Checking Python version..."
$PYTHON_CMD --version

echo ""
echo "[2/6] Installing Python dependencies..."
cd "$BACKEND_DIR"
$PIP_CMD install -r "$REQUIREMENTS_FILE" --quiet
if [ $? -ne 0 ]; then
    echo "[WARN] Retrying dependency installation..."
    $PIP_CMD install --upgrade pip --quiet
    $PIP_CMD install -r "$REQUIREMENTS_FILE"
fi
echo "Dependencies installed."

echo ""
echo "[3/6] Creating data directories..."
mkdir -p "$BACKEND_DIR/data"
mkdir -p "$BACKEND_DIR/data_lake/warehouse"
mkdir -p "$BACKEND_DIR/data_lake/metadata"

echo ""
echo "[4/6] Initializing database and seed data..."
cd "$BACKEND_APP_DIR"
$PYTHON_CMD init_data.py
if [ $? -ne 0 ]; then
    echo "[ERROR] Data initialization failed."
    exit 1
fi

echo ""
echo "[5/6] Checking Docker infrastructure..."
if command -v docker &> /dev/null; then
    echo "Docker detected. Run 'docker compose up -d' to start Superset/Redis/MediaMTX."
else
    echo "Docker not detected. Skipping optional middleware startup."
fi

echo ""
echo "[6/6] Starting FastAPI server on http://$HOST:$PORT ..."
echo ""
echo "============================================================"
echo "Service endpoints:"
echo "  Web Interface:       http://localhost:$PORT"
echo "  API Documentation:   http://localhost:$PORT/docs"
echo "  API Health Check:    http://localhost:$PORT/api/health"
echo "  Dask Dashboard:      http://localhost:8787"
echo "============================================================"
echo ""
echo "Press Ctrl+C to stop."
echo ""

cd "$BACKEND_APP_DIR"
exec $PYTHON_CMD -c "import uvicorn; uvicorn.run('main:app', host='$HOST', port=$PORT, log_level='info', access_log=False)"
