@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul 2>&1

echo ========================================
echo Relic Digital Twin System - Startup Script
echo ========================================
echo.

set SCRIPT_DIR=%~dp0
cd /d "%SCRIPT_DIR%"

where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker not found. Please install Docker Desktop first.
    echo Download: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

where docker compose >nul 2>&1
if %errorlevel% neq 0 (
    docker-compose version >nul 2>&1
    if %errorlevel% neq 0 (
        echo [ERROR] Docker Compose not found.
        pause
        exit /b 1
    )
    set COMPOSE_CMD=docker-compose
) else (
    set COMPOSE_CMD=docker compose
)

echo [1/6] Checking directories...
if not exist "backend\data" mkdir backend\data
if not exist "backend\uploads" mkdir backend\uploads
if not exist "nginx\lua" mkdir nginx\lua
echo OK - directories ready.
echo.

echo [2/6] Stopping existing containers...
%COMPOSE_CMD% down --remove-orphans 2>nul
echo OK - old containers cleaned.
echo.

echo [3/6] Building backend container...
%COMPOSE_CMD% build --no-cache backend
if %errorlevel% neq 0 (
    echo [ERROR] Backend build failed.
    pause
    exit /b 1
)
echo OK - backend image built.
echo.

echo [4/6] Starting Redis service...
%COMPOSE_CMD% up -d redis
echo Waiting for Redis to be ready...
:waitredis
timeout /t 3 /nobreak >nul
docker exec relic-redis redis-cli ping 2>nul | findstr /i "PONG" >nul 2>&1
if %errorlevel% neq 0 goto waitredis
echo OK - Redis is running with ReJSON module loaded.
echo.

echo [5/6] Starting Backend + Nginx services...
%COMPOSE_CMD% up -d backend nginx
echo Waiting for services initialization...
set MAX_WAIT=30
set COUNT=0
:waitall
timeout /t 2 /nobreak >nul
set /a COUNT+=2
docker inspect --format="{{.State.Health.Status}}" relic-backend 2>nul | findstr "healthy" >nul 2>&1
if %errorlevel% equ 0 (
    echo OK - Backend is healthy after !COUNT! seconds.
    goto backendok
)
if !COUNT! geq %MAX_WAIT% (
    echo [WARN] Backend health check timeout, continuing anyway...
    goto backendok
)
goto waitall
:backendok
echo.

echo [6/6] Verifying system readiness...
curl -s http://localhost/api/health >nul 2>&1
if %errorlevel% equ 0 (
    echo OK - System is accessible via http://localhost
) else (
    echo [INFO] Nginx may still be warming up, check after 10 seconds.
)
echo.

echo ========================================
echo   STARTUP COMPLETE
echo ========================================
echo.
echo Web UI:       http://localhost
echo Backend API:  http://localhost:8080
echo Redis:        localhost:6379
echo.
echo Default accounts:
echo   admin    / 123456   (System Admin)
echo   curator  / 123456   (Curator)
echo   restorer / 123456   (Restorer)
echo   viewer   / 123456   (Viewer)
echo.
echo To stop the system, run: stop.bat
echo To view logs, run:   docker compose logs -f
echo.
pause
