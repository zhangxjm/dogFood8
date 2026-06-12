@echo off
setlocal EnableDelayedExpansion

echo ============================================
echo  Supply Chain Finance System - Startup
echo ============================================
echo.

set JAVA_HOME_CHECK=0
where java >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    set JAVA_HOME_CHECK=1
    echo [OK] Java found
) else (
    echo [ERROR] Java not found. Please install JDK 1.8+
    goto :eof
)

where mvn >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Maven found
) else (
    echo [ERROR] Maven not found. Please install Maven 3.6+
    goto :eof
)

echo.
echo [Step 1/6] Creating data directories...
if not exist "data" mkdir data
echo [OK] Data directory ready

echo.
echo [Step 2/6] Building all modules...
call mvn clean package -DskipTests -q
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Maven build failed!
    goto :eof
)
echo [OK] Build successful

echo.
echo [Step 3/6] Starting Eureka Server (port 8761)...
start "SCF-Eureka" java -jar eureka-server/target/eureka-server-1.0.0.jar
echo [OK] Eureka starting...
timeout /t 15 /nobreak >nul

echo.
echo [Step 4/6] Starting Gateway Server (port 8080)...
start "SCF-Gateway" java -jar gateway-server/target/gateway-server-1.0.0.jar
echo [OK] Gateway starting...
timeout /t 10 /nobreak >nul

echo.
echo [Step 5/6] Starting backend microservices...
start "SCF-CoreEnterprise" java -jar core-enterprise-service/target/core-enterprise-service-1.0.0.jar
timeout /t 5 /nobreak >nul
start "SCF-Distributor" java -jar distributor-service/target/distributor-service-1.0.0.jar
timeout /t 5 /nobreak >nul
start "SCF-Logistics" java -jar logistics-service/target/logistics-service-1.0.0.jar
timeout /t 5 /nobreak >nul
start "SCF-RiskControl" java -jar risk-control-service/target/risk-control-service-1.0.0.jar
timeout /t 5 /nobreak >nul
start "SCF-AssetConfirmation" java -jar asset-confirmation-service/target/asset-confirmation-service-1.0.0.jar
timeout /t 5 /nobreak >nul
start "SCF-CanalSync" java -jar canal-sync-service/target/canal-sync-service-1.0.0.jar
echo [OK] All microservices starting...

echo.
echo [Step 6/6] Starting Frontend (port 3000)...
cd scf-frontend
if not exist "node_modules" (
    echo [INFO] Installing npm dependencies...
    call npm install --legacy-peer-deps
)
start "SCF-Frontend" cmd /c "npm run serve"
cd ..
echo [OK] Frontend starting...

echo.
echo ============================================
echo  All services are starting!
echo ============================================
echo.
echo  Frontend:       http://localhost:3000
echo  API Gateway:    http://localhost:8080
echo  Eureka:         http://localhost:8761
echo  Core Service:   http://localhost:8081
echo  Distributor:    http://localhost:8082
echo  Logistics:      http://localhost:8083
echo  Risk Control:   http://localhost:8084
echo  Asset Confirm:  http://localhost:8085
echo  Canal Sync:     http://localhost:8086
echo.
echo  Default Login: admin / admin123
echo ============================================

timeout /t 30 /nobreak >nul
echo.
echo [INFO] Checking service health...
curl -s http://localhost:8761 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Eureka is running
) else (
    echo [WARN] Eureka may still be starting...
)

echo.
echo [DONE] Startup process completed.
echo Press any key to exit this window (services will keep running)...
pause >nul
