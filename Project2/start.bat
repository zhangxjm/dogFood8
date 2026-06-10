@echo off
echo ========================================
echo  Ancient Books Restoration Platform
echo ========================================
echo.

echo [1/5] Checking Python environment...
python --version
if errorlevel 1 (
    echo Error: Python not found. Please install Python first.
    pause
    exit /b 1
)
echo Python is available.
echo.

echo [2/5] Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install dependencies.
    pause
    exit /b 1
)
echo Dependencies installed successfully.
echo.

echo [3/5] Running database migrations...
python manage.py migrate
if errorlevel 1 (
    echo Error: Failed to run migrations.
    pause
    exit /b 1
)
echo Database migrations completed.
echo.

echo [4/5] Initializing sample data...
python manage.py init_data
echo Sample data initialization completed.
echo.

echo [5/5] Starting Django development server...
echo Server will run on http://127.0.0.1:8000
echo.
echo Default accounts:
echo   - Admin: admin / admin123456
echo   - Volunteer1: volunteer1 / volunteer123
echo   - Volunteer2: volunteer2 / volunteer123
echo.
echo Press Ctrl+C to stop the server.
echo ========================================
echo.

python manage.py runserver 0.0.0.0:8000

pause
