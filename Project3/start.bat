@echo off
echo ========================================
echo Pet Sitting Platform - Startup Script
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)
echo Node.js is installed.
echo.

echo [2/4] Installing backend dependencies...
cd backend
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install backend dependencies.
        pause
        exit /b 1
    )
) else (
    echo Backend dependencies already installed.
)
cd ..
echo.

echo [3/4] Initializing database and test data...
cd backend
call npm run init
cd ..
echo.

echo [4/4] Installing frontend dependencies...
cd frontend
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install frontend dependencies.
        pause
        exit /b 1
    )
) else (
    echo Frontend dependencies already installed.
)
cd ..
echo.

echo ========================================
echo Starting backend server...
echo Backend API: http://localhost:5000
echo ========================================
start "Pet Sitting Backend" cmd /k "cd backend && npm start"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo Starting frontend dev server...
echo Frontend: http://localhost:3000
echo ========================================
start "Pet Sitting Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo System Startup Complete!
echo ========================================
echo.
echo Services:
echo   - Backend API:  http://localhost:5000
echo   - Frontend Web: http://localhost:3000
echo.
echo Test Accounts:
echo   - Pet Owner:  owner1 / 123456
echo   - Pet Owner:  owner2 / 123456
echo   - Foster:     foster1 / 123456
echo   - Foster:     foster2 / 123456
echo   - Foster:     foster3 / 123456
echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the services.
echo.
pause
