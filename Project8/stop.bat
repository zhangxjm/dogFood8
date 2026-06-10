@echo off
setlocal

echo ========================================
echo   Power Dispatch System - Stop Script
echo ========================================
echo.

cd /d "%~dp0"

echo [INFO] Stopping Spring Boot process on port 8080...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080" ^| findstr "LISTENING"') do (
    echo [INFO] Killing PID: %%a
    taskkill /F /PID %%a 2>nul
)

echo.
echo [INFO] Stopping Docker containers...
where docker >nul 2>nul
if %errorlevel% equ 0 (
    docker info >nul 2>nul
    if %errorlevel% equ 0 (
        if exist "docker-compose.yml" (
            docker compose down 2>nul
            echo [OK] Docker containers stopped.
        )
    )
)

echo.
echo [OK] All services stopped.
echo.
pause
endlocal
