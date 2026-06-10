@echo off
chcp 65001 >nul
echo ========================================
echo   Edge Gateway Management System
echo ========================================
echo.

where go >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Go is not installed or not in PATH
    echo Please install Go 1.21+ from https://golang.org/dl/
    pause
    exit /b 1
)

echo [INFO] Checking Go version...
go version
echo.

if not exist "data" (
    echo [INFO] Creating data directory...
    mkdir data
    mkdir data\cache
    mkdir data\offline_queue
)

if not exist "go.sum" (
    echo [INFO] Initializing Go modules and downloading dependencies...
    go mod tidy
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to download dependencies
        pause
        exit /b 1
    )
)

echo.
echo [INFO] Building the application...
go build -o edge-gateway-server.exe ./cmd/server
if %errorlevel% neq 0 (
    echo [ERROR] Build failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Starting Edge Gateway Server
echo   Web UI: http://localhost:8080
echo   Press Ctrl+C to stop
echo ========================================
echo.

set SERVER_PORT=8080
set DATABASE_PATH=./data/edge_gateway.db
set CACHE_DIR=./data/cache
set ETCD_ENDPOINTS=localhost:2379

edge-gateway-server.exe
