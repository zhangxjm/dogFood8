#!/bin/bash
echo "========================================"
echo "Satellite Monitor System - Start Script"
echo "========================================"

echo ""
echo "[1/5] Starting middleware containers..."
docker-compose up -d
if [ $? -ne 0 ]; then
    echo "Failed to start middleware containers"
    exit 1
fi
echo "Middleware containers started successfully"
echo "Waiting for middleware to be ready..."
sleep 30

echo ""
echo "[2/5] Building backend services with Maven..."
mvn clean package -DskipTests
if [ $? -ne 0 ]; then
    echo "Maven build failed"
    exit 1
fi
echo "Maven build completed successfully"

echo ""
echo "[3/5] Starting backend microservices..."

BASE_DIR=$(cd "$(dirname "$0")" && pwd)

echo "Starting gateway-service..."
cd "$BASE_DIR/satellite-monitor-gateway"
nohup java -jar target/satellite-monitor-gateway-1.0.0.jar > gateway.log 2>&1 &
sleep 5

echo "Starting collection-service..."
cd "$BASE_DIR/satellite-monitor-collection"
nohup java -jar target/satellite-monitor-collection-1.0.0.jar > collection.log 2>&1 &
sleep 5

echo "Starting processor-service..."
cd "$BASE_DIR/satellite-monitor-processor"
nohup java -jar target/satellite-monitor-processor-1.0.0.jar > processor.log 2>&1 &
sleep 5

echo "Starting diagnosis-service..."
cd "$BASE_DIR/satellite-monitor-diagnosis"
nohup java -jar target/satellite-monitor-diagnosis-1.0.0.jar > diagnosis.log 2>&1 &
sleep 5

echo "Starting command-service..."
cd "$BASE_DIR/satellite-monitor-command"
nohup java -jar target/satellite-monitor-command-1.0.0.jar > command.log 2>&1 &
sleep 5

echo "Starting trace-service..."
cd "$BASE_DIR/satellite-monitor-trace"
nohup java -jar target/satellite-monitor-trace-1.0.0.jar > trace.log 2>&1 &
sleep 10
echo "Backend microservices started"

echo ""
echo "[4/5] Building frontend..."
cd "$BASE_DIR/satellite-monitor-frontend"
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "Frontend dependencies installation failed"
        exit 1
    fi
fi
echo "Building frontend..."
npm run build
if [ $? -ne 0 ]; then
    echo "Frontend build failed"
    exit 1
fi
echo "Frontend build completed"

echo ""
echo "[5/5] Starting frontend..."
cd "$BASE_DIR/satellite-monitor-frontend"
nohup npm run serve > frontend.log 2>&1 &
echo "Frontend started"

echo ""
echo "========================================"
echo "All services started successfully!"
echo "========================================"
echo "Gateway:          http://localhost:9000"
echo "Frontend:         http://localhost:8080"
echo "Nacos:            http://localhost:8848/nacos"
echo "Sentinel:         http://localhost:8858"
echo "========================================"
