@echo off
echo ========================================
echo Community Health Management System
echo Startup Script (Windows)
echo ========================================
echo.

echo [1/3] Starting Backend Server...
start "Backend" cmd /k "cd /d %~dp0backend && mvn spring-boot:run"

echo Waiting for backend to start...
timeout /t 15 /nobreak >nul

echo.
echo [2/3] Starting Frontend Server...
start "Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo [3/3] Starting Mini App Preview (H5)...
start "MiniApp" cmd /k "cd /d %~dp0miniapp && npm install --legacy-peer-deps && npm run dev:h5"

echo.
echo ========================================
echo All services starting...
echo.
echo Backend API:    http://localhost:8080/api
echo Frontend:       http://localhost:3000
echo Mini App (H5):  http://localhost:10086
echo.
echo Press any key to exit this window (services will continue running)
echo ========================================
pause >nul
