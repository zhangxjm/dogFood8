@echo off
setlocal

echo Stopping all Docker containers...
docker compose down

echo.
echo All middleware services stopped.
echo FastAPI service: please press Ctrl+C in its terminal window.
echo.

pause
endlocal
