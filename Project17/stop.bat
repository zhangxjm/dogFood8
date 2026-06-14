@echo off
chcp 65001 >nul 2>&1

echo ========================================
echo Relic Digital Twin System - Stop Script
echo ========================================
echo.

cd /d "%~dp0"

where docker compose >nul 2>&1
if %errorlevel% equ 0 (
    set COMPOSE_CMD=docker compose
) else (
    set COMPOSE_CMD=docker-compose
)

echo Stopping all services...
%COMPOSE_CMD% down

echo.
echo All services stopped successfully.
echo To remove data volumes, run: docker compose down -v
echo.
pause
