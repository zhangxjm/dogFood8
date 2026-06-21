@echo off
chcp 65001 >nul
echo ========================================
echo Biopharma R&D Data Management System
echo ========================================
echo.

if not exist "data" mkdir data
if not exist "uploads" mkdir uploads
if not exist "exports" mkdir exports

echo Checking Maven build...
call mvn clean package -DskipTests
if %errorlevel% neq 0 (
    echo Maven build failed!
    pause
    exit /b 1
)

echo.
echo Starting application...
echo Server URL: http://localhost:8080
echo Press Ctrl+C to stop
echo.
java -jar target/biopharma-rdms-1.0.0.jar
