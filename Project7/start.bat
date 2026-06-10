@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ============================================
echo   Digital Twin Port System - Start Script
echo ============================================
echo.

cd /d "%~dp0"

echo [1/6] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)
for /f "delims=" %%i in ('node --version') do set NODE_VER=%%i
echo OK Node.js version: %NODE_VER%
echo.

echo [2/6] Checking Docker (optional for Redis)...
docker --version >nul 2>&1
if errorlevel 1 (
    echo WARN Docker not found, Redis Cluster will run in fallback mode
    set DOCKER_OK=0
) else (
    for /f "delims=" %%i in ('docker --version') do set DOCKER_VER=%%i
    echo OK Docker version: %DOCKER_VER%
    set DOCKER_OK=1
)
echo.

if "%DOCKER_OK%"=="1" (
    echo [3/6] Starting Redis Cluster containers...
    docker-compose up -d >nul 2>&1
    timeout /t 3 /nobreak >nul
    echo OK Redis containers started
) else (
    echo [3/6] Skipping Redis Cluster (Docker not available)
)
echo.

echo [4/6] Installing dependencies...
if not exist "node_modules" (
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo ERROR Failed to install root dependencies
        pause
        exit /b 1
    )
)

if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call npm install --no-audit --no-fund
    cd ..
    if errorlevel 1 (
        echo ERROR Failed to install backend dependencies
        pause
        exit /b 1
    )
)

if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install --no-audit --no-fund
    cd ..
    if errorlevel 1 (
        echo ERROR Failed to install frontend dependencies
        pause
        exit /b 1
    )
)
echo OK Dependencies installed
echo.

echo [5/6] Initializing database...
if not exist "backend\data\port.db" (
    cd backend
    call npx ts-node src/database/init-data.ts
    cd ..
    if errorlevel 1 (
        echo ERROR Database initialization failed
        pause
        exit /b 1
    )
) else (
    echo OK Database already exists
)
echo.

echo [6/6] Starting services...
echo ============================================
echo   Backend API:      http://localhost:3000
echo   Frontend Web:     http://localhost:5173
echo   WebSocket:        ws://localhost:3000
echo   Redis Cluster:    localhost:6379, 6380, 6381
echo ============================================
echo.
echo Press Ctrl+C to stop all services
echo.

start "Port-Backend" cmd /k "cd /d %~dp0backend && npm run start:dev"
timeout /t 3 /nobreak >nul
start "Port-Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo Services starting... You can now open http://localhost:5173
pause
