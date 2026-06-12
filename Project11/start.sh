#!/bin/bash

echo "============================================"
echo " Supply Chain Finance System - Startup"
echo "============================================"
echo

command -v java >/dev/null 2>&1 || { echo "[ERROR] Java not found. Install JDK 1.8+"; exit 1; }
command -v mvn >/dev/null 2>&1 || { echo "[ERROR] Maven not found. Install Maven 3.6+"; exit 1; }
echo "[OK] Java and Maven found"

echo
echo "[Step 1/6] Creating data directories..."
mkdir -p data
echo "[OK] Data directory ready"

echo
echo "[Step 2/6] Building all modules..."
mvn clean package -DskipTests -q
if [ $? -ne 0 ]; then
    echo "[ERROR] Maven build failed!"
    exit 1
fi
echo "[OK] Build successful"

echo
echo "[Step 3/6] Starting Eureka Server (port 8761)..."
java -jar eureka-server/target/eureka-server-1.0.0.jar &
EUREKA_PID=$!
echo "[OK] Eureka starting... PID=$EUREKA_PID"
sleep 15

echo
echo "[Step 4/6] Starting Gateway Server (port 8080)..."
java -jar gateway-server/target/gateway-server-1.0.0.jar &
GATEWAY_PID=$!
echo "[OK] Gateway starting... PID=$GATEWAY_PID"
sleep 10

echo
echo "[Step 5/6] Starting backend microservices..."
java -jar core-enterprise-service/target/core-enterprise-service-1.0.0.jar &
echo "[OK] Core Enterprise starting..."
sleep 5

java -jar distributor-service/target/distributor-service-1.0.0.jar &
echo "[OK] Distributor starting..."
sleep 5

java -jar logistics-service/target/logistics-service-1.0.0.jar &
echo "[OK] Logistics starting..."
sleep 5

java -jar risk-control-service/target/risk-control-service-1.0.0.jar &
echo "[OK] Risk Control starting..."
sleep 5

java -jar asset-confirmation-service/target/asset-confirmation-service-1.0.0.jar &
echo "[OK] Asset Confirmation starting..."
sleep 5

java -jar canal-sync-service/target/canal-sync-service-1.0.0.jar &
echo "[OK] Canal Sync starting..."
sleep 5

echo
echo "[Step 6/6] Starting Frontend (port 3000)..."
cd scf-frontend
if [ ! -d "node_modules" ]; then
    echo "[INFO] Installing npm dependencies..."
    npm install --legacy-peer-deps
fi
npm run serve &
FRONTEND_PID=$!
cd ..
echo "[OK] Frontend starting... PID=$FRONTEND_PID"

echo
echo "============================================"
echo " All services are starting!"
echo "============================================"
echo
echo " Frontend:       http://localhost:3000"
echo " API Gateway:    http://localhost:8080"
echo " Eureka:         http://localhost:8761"
echo " Core Service:   http://localhost:8081"
echo " Distributor:    http://localhost:8082"
echo " Logistics:      http://localhost:8083"
echo " Risk Control:   http://localhost:8084"
echo " Asset Confirm:  http://localhost:8085"
echo " Canal Sync:     http://localhost:8086"
echo
echo " Default Login: admin / admin123"
echo "============================================"

sleep 30
echo
echo "[DONE] Startup process completed."
