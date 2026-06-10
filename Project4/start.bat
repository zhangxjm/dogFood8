@echo off
echo ========================================
echo Satellite Monitor System - Start Script
echo ========================================

echo.
echo [1/5] Starting middleware containers...
docker-compose up -d
if %errorlevel% neq 0 (
    echo Failed to start middleware containers
    exit /b %errorlevel%
)
echo Middleware containers started successfully
echo Waiting for middleware to be ready...
timeout /t 30 /nobreak > nul

echo.
echo [2/5] Building backend services with Maven...
call mvn clean package -DskipTests
if %errorlevel% neq 0 (
    echo Maven build failed
    exit /b %errorlevel%
)
echo Maven build completed successfully

echo.
echo [3/5] Starting backend microservices...

echo Starting gateway-service...
start "gateway-service" cmd /c "cd /d %~dp0satellite-monitor-gateway && java -jar target/satellite-monitor-gateway-1.0.0.jar"
timeout /t 5 /nobreak > nul

echo Starting collection-service...
start "collection-service" cmd /c "cd /d %~dp0satellite-monitor-collection && java -jar target/satellite-monitor-collection-1.0.0.jar"
timeout /t 5 /nobreak > nul

echo Starting processor-service...
start "processor-service" cmd /c "cd /d %~dp0satellite-monitor-processor && java -jar target/satellite-monitor-processor-1.0.0.jar"
timeout /t 5 /nobreak > nul

echo Starting diagnosis-service...
start "diagnosis-service" cmd /c "cd /d %~dp0satellite-monitor-diagnosis && java -jar target/satellite-monitor-diagnosis-1.0.0.jar"
timeout /t 5 /nobreak > nul

echo Starting command-service...
start "command-service" cmd /c "cd /d %~dp0satellite-monitor-command && java -jar target/satellite-monitor-command-1.0.0.jar"
timeout /t 5 /nobreak > nul

echo Starting trace-service...
start "trace-service" cmd /c "cd /d %~dp0satellite-monitor-trace && java -jar target/satellite-monitor-trace-1.0.0.jar"
timeout /t 10 /nobreak > nul
echo Backend microservices started

echo.
echo [4/5] Building frontend...
cd /d %~dp0satellite-monitor-frontend
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo Frontend dependencies installation failed
        exit /b %errorlevel%
    )
)
echo Building frontend...
call npm run build
if %errorlevel% neq 0 (
    echo Frontend build failed
    exit /b %errorlevel%
)
echo Frontend build completed
cd /d %~dp0

echo.
echo [5/5] Starting frontend...
cd /d %~dp0satellite-monitor-frontend
start "frontend" cmd /c "npm run serve"
cd /d %~dp0
echo Frontend started

echo.
echo ========================================
echo All services started successfully!
echo ========================================
echo Gateway:          http://localhost:9000
echo Frontend:         http://localhost:8080
echo Nacos:            http://localhost:8848/nacos
echo Sentinel:         http://localhost:8858
echo ========================================
pause
