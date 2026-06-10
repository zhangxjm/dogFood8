#!/bin/bash
echo "========================================"
echo "Community Health Management System"
echo "Startup Script (Linux/Mac)"
echo "========================================"
echo ""

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "[1/3] Starting Backend Server..."
cd "$SCRIPT_DIR/backend"
mvn spring-boot:run &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 15

echo ""
echo "[2/3] Starting Frontend Server..."
cd "$SCRIPT_DIR/frontend"
npm install
npm run dev &
FRONTEND_PID=$!

echo ""
echo "[3/3] Starting Mini App Preview (H5)..."
cd "$SCRIPT_DIR/miniapp"
npm install --legacy-peer-deps
npm run dev:h5 &
MINIAPP_PID=$!

echo ""
echo "========================================"
echo "All services starting..."
echo ""
echo "Backend API:    http://localhost:8080/api"
echo "Frontend:       http://localhost:3000"
echo "Mini App (H5):  http://localhost:10086"
echo ""
echo "Backend PID:  $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo "MiniApp PID:  $MINIAPP_PID"
echo ""
echo "Press Ctrl+C to stop all services"
echo "========================================"

trap "kill $BACKEND_PID $FRONTEND_PID $MINIAPP_PID 2>/dev/null; echo 'All services stopped'; exit" SIGINT SIGTERM

wait
