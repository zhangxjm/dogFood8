#!/bin/bash

echo "========================================"
echo "Pet Sitting Platform - Startup Script"
echo "========================================"
echo ""

echo "[1/4] Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed. Please install Node.js first."
    exit 1
fi
node --version
echo "Node.js is installed."
echo ""

echo "[2/4] Installing backend dependencies..."
cd backend
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to install backend dependencies."
        exit 1
    fi
else
    echo "Backend dependencies already installed."
fi
cd ..
echo ""

echo "[3/4] Initializing database and test data..."
cd backend
npm run init
cd ..
echo ""

echo "[4/4] Installing frontend dependencies..."
cd frontend
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to install frontend dependencies."
        exit 1
    fi
else
    echo "Frontend dependencies already installed."
fi
cd ..
echo ""

echo "========================================"
echo "Starting backend server..."
echo "Backend API: http://localhost:5000"
echo "========================================"
cd backend
npm start &
BACKEND_PID=$!
cd ..

sleep 5

echo ""
echo "========================================"
echo "Starting frontend dev server..."
echo "Frontend: http://localhost:3000"
echo "========================================"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "========================================"
echo "System Startup Complete!"
echo "========================================"
echo ""
echo "Services:"
echo "  - Backend API:  http://localhost:5000"
echo "  - Frontend Web: http://localhost:3000"
echo ""
echo "Test Accounts:"
echo "  - Pet Owner:  owner1 / 123456"
echo "  - Pet Owner:  owner2 / 123456"
echo "  - Foster:     foster1 / 123456"
echo "  - Foster:     foster2 / 123456"
echo "  - Foster:     foster3 / 123456"
echo ""
echo "Press Ctrl+C to stop all services."

trap "echo 'Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

wait
