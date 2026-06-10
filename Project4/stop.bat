@echo off
echo ========================================
echo Satellite Monitor System - Stop Script
echo ========================================

echo.
echo [1/3] Stopping backend microservices...
taskkill /F /FI "WINDOWTITLE eq gateway-service*" > nul 2>&1
taskkill /F /FI "WINDOWTITLE eq collection-service*" > nul 2>&1
taskkill /F /FI "WINDOWTITLE eq processor-service*" > nul 2>&1
taskkill /F /FI "WINDOWTITLE eq diagnosis-service*" > nul 2>&1
taskkill /F /FI "WINDOWTITLE eq command-service*" > nul 2>&1
taskkill /F /FI "WINDOWTITLE eq trace-service*" > nul 2>&1
echo Backend microservices stopped

echo.
echo [2/3] Stopping frontend...
taskkill /F /FI "WINDOWTITLE eq frontend*" > nul 2>&1
echo Frontend stopped

echo.
echo [3/3] Stopping middleware containers...
docker-compose down
echo Middleware containers stopped

echo.
echo ========================================
echo All services stopped successfully!
echo ========================================
pause
