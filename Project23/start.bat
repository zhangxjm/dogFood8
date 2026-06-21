@echo off
echo ========================================
echo Railway Signal Monitoring System
echo Startup Script
echo ========================================
echo.

echo [1/3] Checking Docker containers...
docker-compose ps >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running. Starting Docker containers...
    docker-compose up -d
    echo Waiting for services to be ready...
    timeout /t 30 /nobreak >nul
) else (
    echo Docker containers are running.
)

echo.
echo [2/3] Checking Go dependencies...
if not exist "go.sum" (
    echo Downloading Go dependencies...
    go mod download
    echo Dependencies downloaded.
) else (
    echo Dependencies already exist.
)

echo.
echo [3/3] Starting backend server...
echo.
echo ========================================
echo System starting...
echo Web Interface: http://localhost:3000
echo RQLite HTTP API: http://localhost:4001
echo GeoServer: http://localhost:8080/geoserver
echo ========================================
echo.

set PORT=3000
set DB_PATH=./data/signal_monitor.db

go run main.go

pause
