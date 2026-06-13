#!/bin/bash

echo "========================================"
echo " Edu Metaverse Classroom - Startup"
echo "========================================"
echo ""

echo "[1/4] Checking Node.js environment..."
node --version
if [ $? -ne 0 ]; then
    echo "ERROR: Node.js not found. Please install Node.js 18+"
    exit 1
fi

echo ""
echo "[2/4] Installing dependencies..."
if [ ! -d "node_modules" ]; then
    npm install
fi

echo ""
echo "[3/4] Initializing database..."
npm run init:db

echo ""
echo "[4/4] Building signaling server..."
npm run build:signaling

echo ""
echo "========================================"
echo " Starting services..."
echo " Next.js:    http://localhost:3000"
echo " Signaling:  http://localhost:3001"
echo "========================================"
echo ""

npm run dev
