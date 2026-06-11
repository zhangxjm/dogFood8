@echo off
setlocal enabledelayedexpansion

echo ========================================
echo Ocean Monitoring System - Startup
echo ========================================

cd /d "%~dp0"

if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo Failed to create virtual environment
        exit /b 1
    )
)

call venv\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo Failed to install dependencies
    exit /b 1
)

echo Initializing database...
python init_db.py
if errorlevel 1 (
    echo Failed to initialize database
    exit /b 1
)

echo.
echo ========================================
echo Starting Ocean Monitoring System
echo ========================================
echo.
echo Web Interface: http://localhost:5000
echo ZMQ Publisher Port: 5555
echo ZMQ Subscriber Port: 5556
echo ZMQ Processor Port: 5557
echo.
echo Press Ctrl+C to stop
echo ========================================
echo.

python main.py

endlocal
