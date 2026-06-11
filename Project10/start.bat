@echo off
echo ============================================
echo   V2X Platform - Starting Services
echo ============================================
echo.

echo [1/6] Checking Docker environment...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not installed or not running
    echo Please install Docker Desktop and start it first
    pause
    exit /b 1
)
echo Docker is ready
echo.

echo [2/6] Checking Docker Compose...
docker compose version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker Compose is not available
    pause
    exit /b 1
)
echo Docker Compose is ready
echo.

echo [3/6] Creating required directories...
if not exist "config\prometheus\rules" mkdir config\prometheus\rules
if not exist "config\grafana\provisioning\dashboards" mkdir config\grafana\provisioning\dashboards
echo Directories created
echo.

echo [4/6] Stopping old containers if running...
docker compose down >nul 2>&1
echo Old containers stopped
echo.

echo [5/6] Building and starting all services...
echo This may take several minutes on first run...
echo.
docker compose up -d --build
if errorlevel 1 (
    echo.
    echo ERROR: Failed to start services
    echo Please check the error messages above
    pause
    exit /b 1
)
echo.

echo [6/6] Waiting for services to initialize...
timeout /t 15 /nobreak >nul
echo.

echo ============================================
echo   All services started successfully!
echo ============================================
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
echo To stop services, run: stop.bat
echo To view logs, run: docker compose logs -f
echo.
pause
