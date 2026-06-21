@echo off
echo ============================================
echo   City Utility Tunnel Monitoring System
echo   Starting Service...
echo ============================================
echo.

cd /d "%~dp0"

echo Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js is available.
echo.

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo Error: Failed to install dependencies.
        pause
        exit /b 1
    )
    echo Dependencies installed successfully.
    echo.
)

echo Initializing database...
call node server/database/init.js
echo.

echo Starting server...
echo.
echo ============================================
echo   Service is running
echo   URL: http://localhost:3000
echo   Press Ctrl+C to stop
echo ============================================
echo.

node server/app.js

pause
