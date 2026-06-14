@echo off
echo ========================================
echo Cross-Border Payment Compliance System
echo Startup Script
echo ========================================
echo.

where docker >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [WARN] Docker not found, skipping Keycloak setup
    echo [INFO] System will use built-in JWT auth instead
    goto :skip_docker
)

echo [INFO] Starting Keycloak via Docker...
docker compose -f "%~dp0docker-compose.yml" up -d

echo [INFO] Waiting for Keycloak to start (30s)...
timeout /t 30 /nobreak >nul

echo [INFO] Importing Keycloak realm...
echo [INFO] Keycloak realm import is handled by volume mount or manual import

:skip_docker

where java >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Java not found! Please install JDK 17+
    pause
    exit /b 1
)

echo [INFO] Java version:
java -version 2>&1 | findstr /i "version"

if not exist "%~dp0target" (
    echo [INFO] Building project with Maven...
    cd /d "%~dp0"
    
    where mvn >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo [INFO] Maven not found, using Maven Wrapper...
        if exist "%~dp0mvnw.cmd" (
            call mvnw.cmd clean package -DskipTests
        ) else (
            echo [ERROR] Neither Maven nor Maven Wrapper found!
            echo [INFO] Please install Maven or download Maven Wrapper
            pause
            exit /b 1
        )
    ) else (
        call mvn clean package -DskipTests
    )
)

if not exist "%~dp0data" mkdir "%~dp0data"
if not exist "%~dp0logs" mkdir "%~dp0logs"

echo [INFO] Starting Cross-Border Payment System...
echo [INFO] Application will be available at: http://localhost:8080
echo [INFO] Keycloak will be available at: http://localhost:8180
echo.

cd /d "%~dp0"

java -jar target/crossborder-payment-1.0.0.jar --spring.profiles.active=default

pause
