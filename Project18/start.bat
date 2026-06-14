@echo off
chcp 65001 >nul
setlocal

echo ========================================
echo Oilfield Management System Startup Script
echo ========================================

echo.
echo [Step 1] Starting Docker containers...
docker-compose up -d
if errorlevel 1 (
    echo Failed to start Docker containers
    pause
    exit /b 1
)
echo Docker containers started successfully
echo Waiting for containers to initialize...
timeout /t 15 /nobreak >nul

echo.
echo [Step 2] Creating data directory...
if not exist "data" mkdir data
echo Data directory created

echo.
echo [Step 3] Building Maven project...
call mvn clean package -DskipTests
if errorlevel 1 (
    echo Maven build failed
    pause
    exit /b 1
)
echo Maven build completed successfully

echo.
echo [Step 4] Starting Eureka Server...
start "Eureka-Server" cmd /k "java -jar oilfield-eureka/target/oilfield-eureka.jar"
echo Eureka Server starting on port 8761...
timeout /t 10 /nobreak >nul

echo.
echo [Step 5] Starting Gateway Service...
start "Gateway-Service" cmd /k "java -jar oilfield-gateway/target/oilfield-gateway.jar"
echo Gateway Service starting on port 8080...
timeout /t 10 /nobreak >nul

echo.
echo [Step 6] Starting Data Processing Service...
start "Data-Processing-Service" cmd /k "java -jar oilfield-data-processing/target/oilfield-data-processing.jar"
echo Data Processing Service starting on port 8082...
timeout /t 10 /nobreak >nul

echo.
echo [Step 7] Starting Data Collection Service...
start "Data-Collection-Service" cmd /k "java -jar oilfield-data-collection/target/oilfield-data-collection.jar"
echo Data Collection Service starting on port 8081...
timeout /t 10 /nobreak >nul

echo.
echo [Step 8] Starting Device Control Service...
start "Device-Control-Service" cmd /k "java -jar oilfield-device-control/target/oilfield-device-control.jar"
echo Device Control Service starting on port 8083...
timeout /t 10 /nobreak >nul

echo.
echo [Step 9] Starting Analysis Service...
start "Analysis-Service" cmd /k "java -jar oilfield-analysis/target/oilfield-analysis.jar"
echo Analysis Service starting on port 8084...
timeout /t 10 /nobreak >nul

echo.
echo [Step 10] Starting User Service...
start "User-Service" cmd /k "java -jar oilfield-user/target/oilfield-user.jar"
echo User Service starting on port 8085...
timeout /t 10 /nobreak >nul

echo.
echo [Step 11] Installing frontend dependencies...
cd oilfield-web
if not exist "node_modules" (
    call npm install
    if errorlevel 1 (
        echo Failed to install frontend dependencies
        cd ..
        pause
        exit /b 1
    )
)
cd ..
echo Frontend dependencies ready

echo.
echo [Step 12] Starting Frontend...
start "Frontend" cmd /k "cd oilfield-web && npm run serve"
echo Frontend starting on port 8088...
timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo All services started successfully!
echo ========================================
echo.
echo Service URLs:
echo - Eureka:          http://localhost:8761
echo - Gateway API:     http://localhost:8080
echo - Frontend:        http://localhost:8088
echo - RabbitMQ:        http://localhost:15672 (admin/admin123)
echo - Sentinel:        http://localhost:8858 (admin/admin123)
echo.
echo Default Account: admin / admin123
echo.
echo Press any key to exit...
pause >nul

endlocal
