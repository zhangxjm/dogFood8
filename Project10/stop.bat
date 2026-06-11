@echo off
echo ============================================
echo   V2X Platform - Stopping Services
echo ============================================
echo.

echo Stopping all containers...
docker compose down

echo.
echo ============================================
echo   All services stopped successfully
echo ============================================
echo.
pause
