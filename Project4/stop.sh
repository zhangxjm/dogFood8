#!/bin/bash
echo "========================================"
echo "Satellite Monitor System - Stop Script"
echo "========================================"

echo ""
echo "[1/3] Stopping backend microservices..."
pkill -f "satellite-monitor-gateway-1.0.0.jar"
pkill -f "satellite-monitor-collection-1.0.0.jar"
pkill -f "satellite-monitor-processor-1.0.0.jar"
pkill -f "satellite-monitor-diagnosis-1.0.0.jar"
pkill -f "satellite-monitor-command-1.0.0.jar"
pkill -f "satellite-monitor-trace-1.0.0.jar"
echo "Backend microservices stopped"

echo ""
echo "[2/3] Stopping frontend..."
pkill -f "vue-cli-service serve"
echo "Frontend stopped"

echo ""
echo "[3/3] Stopping middleware containers..."
docker-compose down
echo "Middleware containers stopped"

echo ""
echo "========================================"
echo "All services stopped successfully!"
echo "========================================"
