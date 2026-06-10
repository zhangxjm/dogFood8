@echo off
chcp 65001 >nul
echo ========================================
echo   Edge Gateway - Docker Compose Start
echo ========================================
echo.

where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not installed or not in PATH
    pause
    exit /b 1
)

echo [INFO] Docker detected:
docker --version
echo.

if not exist "data" (
    echo [INFO] Creating data directories...
    mkdir data
    mkdir data\cache
    mkdir data\offline_queue
)

echo [INFO] Building and starting services...
echo.

docker compose up -d --build
if %errorlevel% neq 0 (
    docker-compose up -d --build
)

echo.
echo ========================================
echo   Services Started Successfully
echo ========================================
echo.
echo   Edge Gateway UI:  http://localhost:8080
echo   ETCD Client Port:  localhost:2379
echo.
echo   To view logs:    docker compose logs -f
echo   To stop:         docker compose down
echo ========================================
echo.
pause
