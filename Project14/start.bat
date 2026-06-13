@echo off
echo ========================================
echo   Industrial Digital Twin CNC Machine
echo   Operation and Maintenance System
echo   Startup Script
echo ========================================
echo.

set GOPROXY=https://goproxy.cn,direct
set GONOSUMCHECK=*
set GONOSUMDB=*
set CGO_ENABLED=0

where docker >nul 2>&1
if %errorlevel% equ 0 (
    echo [1/3] Starting NATS message queue via Docker...
    docker compose -f "%~dp0docker-compose.yml" up -d
    if %errorlevel% neq 0 (
        echo [WARN] Docker compose failed, trying docker-compose...
        docker-compose -f "%~dp0docker-compose.yml" up -d
    )
    echo [NATS] Waiting for NATS to be ready...
    timeout /t 5 /nobreak >nul
) else (
    echo [WARN] Docker not found, skipping NATS container startup.
    echo [WARN] System will run in standalone mode without NATS.
)

echo [2/3] Building Go application...
cd /d "%~dp0"
go build -o digital-twin.exe .
if %errorlevel% neq 0 (
    echo [ERROR] Build failed!
    pause
    exit /b 1
)
echo [Build] Success.

echo [3/3] Starting system...
echo.
echo ========================================
echo   System Ports:
echo     - Web UI:    http://localhost:8080
echo     - NATS:      tcp://localhost:4222
echo     - NATS Mon:  http://localhost:8222
echo ========================================
echo.

digital-twin.exe serve

pause
