@echo off
echo ========================================
echo Pet Sitting Platform - Docker Startup
echo ========================================
echo.

echo Checking Docker installation...
docker --version
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed. Please install Docker first.
    pause
    exit /b 1
)
echo Docker is installed.
echo.

echo Building and starting containers...
docker-compose up -d --build

echo.
echo Waiting for services to start...
timeout /t 10 /nobreak >nul

echo.
echo Initializing database...
docker-compose exec -T backend node scripts/initData.js

echo.
echo ========================================
echo Docker Startup Complete!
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
echo To stop services: docker-compose down
echo.
pause
