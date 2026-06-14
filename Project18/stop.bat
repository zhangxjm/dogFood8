@echo off
chcp 65001 >nul
setlocal

echo ========================================
echo Oilfield Management System Stop Script
echo ========================================

echo.
echo Stopping all Java processes...
taskkill /F /IM java.exe 2>nul

echo.
echo Stopping all Node processes...
taskkill /F /IM node.exe 2>nul

echo.
echo Stopping Docker containers...
docker-compose down

echo.
echo All services stopped successfully!
echo Press any key to exit...
pause >nul

endlocal
