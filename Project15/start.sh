#!/bin/bash
echo "========================================"
echo "Cross-Border Payment Compliance System"
echo "Startup Script"
echo "========================================"
echo ""

if command -v docker &> /dev/null; then
    echo "[INFO] Starting Keycloak via Docker..."
    docker compose -f "$(dirname "$0")/docker-compose.yml" up -d
    echo "[INFO] Waiting for Keycloak to start (30s)..."
    sleep 30
else
    echo "[WARN] Docker not found, skipping Keycloak setup"
    echo "[INFO] System will use built-in JWT auth instead"
fi

if ! command -v java &> /dev/null; then
    echo "[ERROR] Java not found! Please install JDK 17+"
    exit 1
fi

echo "[INFO] Java version:"
java -version 2>&1 | head -1

if [ ! -d "$(dirname "$0")/target" ]; then
    echo "[INFO] Building project with Maven..."
    cd "$(dirname "$0")"
    
    if command -v mvn &> /dev/null; then
        mvn clean package -DskipTests
    elif [ -f "$(dirname "$0")/mvnw" ]; then
        ./mvnw clean package -DskipTests
    else
        echo "[ERROR] Neither Maven nor Maven Wrapper found!"
        exit 1
    fi
fi

mkdir -p "$(dirname "$0")/data"
mkdir -p "$(dirname "$0")/logs"

echo "[INFO] Starting Cross-Border Payment System..."
echo "[INFO] Application will be available at: http://localhost:8080"
echo "[INFO] Keycloak will be available at: http://localhost:8180"
echo ""

cd "$(dirname "$0")"
java -jar target/crossborder-payment-1.0.0.jar --spring.profiles.active=default
