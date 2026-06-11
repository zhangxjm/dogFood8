#!/bin/bash
# Judicial Evidence System - Startup Script
# This script starts all services for the judicial blockchain evidence system

SKIP_DOCKER=false
SKIP_GATEWAY=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --skip-docker)
            SKIP_DOCKER=true
            shift
            ;;
        --skip-gateway)
            SKIP_GATEWAY=true
            shift
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
GATEWAY_DIR="$SCRIPT_DIR/gateway"

echo "========================================"
echo "  Judicial Evidence System Startup"
echo "========================================"
echo ""

# Step 1: Start Docker services
if [ "$SKIP_DOCKER" = false ]; then
    echo "[1/5] Starting Docker services..."
    if [ -f "$SCRIPT_DIR/docker-compose.yml" ]; then
        cd "$SCRIPT_DIR"
        docker-compose up -d
        echo "Docker services started successfully"
    else
        echo "docker-compose.yml not found, skipping Docker"
    fi
else
    echo "[1/5] Skipping Docker services"
fi
echo ""

# Step 2: Check Python
echo "[2/5] Checking Python environment..."
if command -v python3 &> /dev/null; then
    PYTHON=python3
elif command -v python &> /dev/null; then
    PYTHON=python
else
    echo "Error: Python not found"
    exit 1
fi
$PYTHON --version
echo ""

# Step 3: Install Python dependencies
echo "[3/5] Installing Python dependencies..."
if [ -f "$BACKEND_DIR/requirements.txt" ]; then
    cd "$BACKEND_DIR"
    pip install -r requirements.txt
    echo "Python dependencies installed"
else
    echo "requirements.txt not found"
fi
echo ""

# Step 4: Initialize database
echo "[4/5] Initializing database..."
cd "$BACKEND_DIR"

$PYTHON manage.py migrate --noinput
echo "Database migration completed"

$PYTHON init_data.py
echo "Sample data initialized"
echo ""

# Step 5: Start Django server
echo "[5/5] Starting Django development server on port 8000..."
echo ""
echo "========================================"
echo "  System Startup Complete!"
echo "========================================"
echo ""
echo "Access URLs:"
echo "  - Main System: http://localhost:8000/"
echo "  - Admin Panel: http://localhost:8000/admin/"
echo "  - Neo4j Browser: http://localhost:7474/"
echo "  - API Gateway: http://localhost:8080/"
echo ""
echo "Default Accounts:"
echo "  - Django Admin: admin / admin123"
echo "  - Neo4j: neo4j / password123"
echo ""

$PYTHON manage.py runserver 0.0.0.0:8000
