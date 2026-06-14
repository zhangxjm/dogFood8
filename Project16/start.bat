@echo off
setlocal enabledelayedexpansion

echo ============================================================
echo Emergency Command Big Data Platform - Startup Script
echo ============================================================
echo.

set SCRIPT_DIR=%~dp0
set BACKEND_DIR=%SCRIPT_DIR%backend
set BACKEND_APP_DIR=%BACKEND_DIR%\app
set REQUIREMENTS_FILE=%BACKEND_DIR%\requirements.txt
set PYTHON_CMD=python
set PIP_CMD=pip
set HOST=0.0.0.0
set PORT=8000

where %PYTHON_CMD% >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python not found. Please install Python 3.9+ first.
    pause
    exit /b 1
)

echo [1/6] Checking Python version...
%PYTHON_CMD% --version

echo.
echo [2/6] Checking and installing dependencies...
cd /d "%BACKEND_DIR%"
%PIP_CMD% install -r "%REQUIREMENTS_FILE%" --quiet
if errorlevel 1 (
    echo [WARN] Some dependencies may need installation, retrying...
    %PIP_CMD% install --upgrade pip --quiet
    %PIP_CMD% install -r "%REQUIREMENTS_FILE%"
)
echo Dependencies installed successfully.

echo.
echo [3/6] Creating necessary directories...
if not exist "%BACKEND_DIR%\data" mkdir "%BACKEND_DIR%\data"
if not exist "%BACKEND_DIR%\data_lake" mkdir "%BACKEND_DIR%\data_lake"
if not exist "%BACKEND_DIR%\data_lake\warehouse" mkdir "%BACKEND_DIR%\data_lake\warehouse"
if not exist "%BACKEND_DIR%\data_lake\metadata" mkdir "%BACKEND_DIR%\data_lake\metadata"

echo.
echo [4/6] Initializing database and seed data...
cd /d "%BACKEND_APP_DIR%"
%PYTHON_CMD% init_data.py
if errorlevel 1 (
    echo [ERROR] Data initialization failed.
    pause
    exit /b 1
)

echo.
echo [5/6] Checking optional Docker infrastructure...
where docker >nul 2>nul
if not errorlevel 1 (
    echo Docker detected. You may run: docker compose up -d
    echo to start Superset, Redis, MediaMTX middleware.
) else (
    echo Docker not detected. Skipping middleware start.
    echo Note: Install Docker for Superset dashboard, Redis cache, video streaming features.
)

echo.
echo [6/6] Starting FastAPI server on http://%HOST%:%PORT% ...
echo.
echo ============================================================
echo Service starting up...
echo   - Web Interface:       http://localhost:%PORT%
echo   - API Documentation:   http://localhost:%PORT%/docs
echo   - API Health Check:    http://localhost:%PORT%/api/health
echo   - Dask Dashboard:      http://localhost:8787 (when available)
echo ============================================================
echo.
echo Press Ctrl+C to stop the server.
echo.

cd /d "%BACKEND_APP_DIR%"
%PYTHON_CMD% -c "import uvicorn; uvicorn.run('main:app', host='%HOST%', port=%PORT%, log_level='info', access_log=False)"

if errorlevel 1 (
    echo.
    echo [WARN] Server startup may need uvicorn, installing...
    %PIP_CMD% install uvicorn[standard]
    %PYTHON_CMD% -c "import uvicorn; uvicorn.run('main:app', host='%HOST%', port=%PORT%, log_level='info', access_log=False)"
)

pause
endlocal
