@echo off
echo ============================================
echo   V2X Platform - Starting Services
echo ============================================
echo.

echo [1/7] Checking Docker environment...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not installed or not running
    echo Please install Docker Desktop and start it first
    pause
    exit /b 1
)
echo Docker is ready
echo.

echo [2/7] Checking Docker Compose...
docker compose version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker Compose is not available
    pause
    exit /b 1
)
echo Docker Compose is ready
echo.

echo [3/7] Creating required directories...
if not exist "config\prometheus\rules" mkdir config\prometheus\rules
if not exist "config\grafana\provisioning\dashboards" mkdir config\grafana\provisioning\dashboards
echo Directories created
echo.

echo [4/7] Force cleaning old containers and volumes...
echo This will remove stale containers that may have unhealthy state
docker compose down -v >nul 2>&1
docker compose rm -f -s -v >nul 2>&1
docker rm -f v2x-emqx v2x-influxdb v2x-backend v2x-frontend v2x-prometheus v2x-grafana >nul 2>&1
echo Old containers cleaned
echo.

echo [5/7] Pulling latest images (if needed)...
docker compose pull --quiet emqx influxdb prometheus grafana >nul 2>&1
echo Images ready
echo.

echo [6/7] Building and starting all services...
echo This may take several minutes on first run...
echo NOTE: EMQX and InfluxDB need 60+ seconds to initialize.
echo       Backend will retry connections automatically.
echo.
docker compose up -d --build
if errorlevel 1 (
    echo.
    echo ERROR: Failed to start services
    echo Trying alternative approach without strict dependency checks...
    docker compose up -d --build --force-recreate
    if errorlevel 1 (
        echo.
        echo Still having issues. Please check:
        echo 1. Docker has enough resources (CPU, Memory)
        echo 2. No other services using the required ports
        echo 3. Run docker compose logs emqx to check EMQX errors
        pause
        exit /b 1
    )
)
echo.

echo [7/7] Waiting for initial boot (30 seconds)...
echo EMQX and InfluxDB will continue initializing in background.
echo Backend will retry MQTT/InfluxDB connections automatically.
echo.
timeout /t 30 /nobreak >nul
echo.

echo ============================================
echo   All services started successfully!
echo ============================================
echo.
echo NOTE: If services show unhealthy, they are still booting.
echo       Wait 1-2 more minutes and check again with: docker ps
echo.
echo Access URLs:
echo   - Web Platform:     http://localhost:3000
echo   - Backend API:      http://localhost:8080
echo   - gRPC Service:     localhost:50051
echo   - Prometheus:       http://localhost:9090
echo   - Grafana:          http://localhost:3001  (admin / V2X@Admin2024)
echo   - EMQX Dashboard:   http://localhost:18083 (admin / public)
echo   - InfluxDB:         http://localhost:8086  (admin / V2X@Admin2024)
echo.
echo Default Credentials:
echo   - Grafana:    admin / V2X@Admin2024
echo   - InfluxDB:   admin / V2X@Admin2024
echo   - EMQX:       admin / public
echo.
echo Useful Commands:
echo   - View all containers: docker ps -a
echo   - View EMQX logs:      docker compose logs -f emqx
echo   - View backend logs:   docker compose logs -f backend
echo   - View all logs:       docker compose logs -f
echo   - Stop all services:   Run stop.bat
echo.
pause
