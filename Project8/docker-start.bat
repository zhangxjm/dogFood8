@echo off
setlocal enabledelayedexpansion

echo ========================================
echo   Power Dispatch System - Docker Start
echo ========================================
echo.

where docker >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Docker not found. Please install Docker Desktop first.
    echo Download: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

echo [INFO] Checking Docker daemon...
docker info >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Docker daemon is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

echo [INFO] Docker is running.
echo.
echo [INFO] Starting Elasticsearch container...
docker compose up -d elasticsearch

echo.
echo [INFO] Waiting for Elasticsearch to start (about 30 seconds)...
set /a counter=0
:wait_es
timeout /t 5 /nobreak >nul
set /a counter+=5
curl -s http://localhost:9200 >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Elasticsearch is ready after !counter! seconds.
    goto :es_ready
)
if !counter! geq 120 (
    echo [WARN] Timeout waiting for Elasticsearch. Continuing anyway.
    goto :es_ready
)
echo [INFO] Waiting ... !counter!s
goto :wait_es

:es_ready
echo.
echo ========================================
echo   Docker services started successfully!
echo ========================================
echo.
echo Elasticsearch REST API: http://localhost:9200
echo.
echo To check container status: docker compose ps
echo To stop containers:      docker compose down
echo.
pause
endlocal
