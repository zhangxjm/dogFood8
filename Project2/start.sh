#!/bin/bash

echo "========================================"
echo " Ancient Books Restoration Platform"
echo "========================================"
echo ""

echo "[1/5] Checking Python environment..."
if ! command -v python3 &> /dev/null; then
    echo "Error: Python not found. Please install Python first."
    exit 1
fi
python3 --version
echo "Python is available."
echo ""

echo "[2/5] Installing dependencies..."
pip3 install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies."
    exit 1
fi
echo "Dependencies installed successfully."
echo ""

echo "[3/5] Running database migrations..."
python3 manage.py migrate
if [ $? -ne 0 ]; then
    echo "Error: Failed to run migrations."
    exit 1
fi
echo "Database migrations completed."
echo ""

echo "[4/5] Initializing sample data..."
python3 manage.py init_data
echo "Sample data initialization completed."
echo ""

echo "[5/5] Starting Django development server..."
echo "Server will run on http://127.0.0.1:8000"
echo ""
echo "Default accounts:"
echo "  - Admin: admin / admin123456"
echo "  - Volunteer1: volunteer1 / volunteer123"
echo "  - Volunteer2: volunteer2 / volunteer123"
echo ""
echo "Press Ctrl+C to stop the server."
echo "========================================"
echo ""

python3 manage.py runserver 0.0.0.0:8000
