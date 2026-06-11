#!/bin/bash

echo "========================================"
echo "Ocean Monitoring System - Startup"
echo "========================================"

cd "$(dirname "$0")"

if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "Failed to create virtual environment"
        exit 1
    fi
fi

source venv/bin/activate

echo "Installing dependencies..."
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "Failed to install dependencies"
    exit 1
fi

echo "Initializing database..."
python init_db.py
if [ $? -ne 0 ]; then
    echo "Failed to initialize database"
    exit 1
fi

echo ""
echo "========================================"
echo "Starting Ocean Monitoring System"
echo "========================================"
echo ""
echo "Web Interface: http://localhost:5000"
echo "ZMQ Publisher Port: 5555"
echo "ZMQ Subscriber Port: 5556"
echo "ZMQ Processor Port: 5557"
echo ""
echo "Press Ctrl+C to stop"
echo "========================================"
echo ""

python main.py
