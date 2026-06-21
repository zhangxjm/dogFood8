#!/bin/bash

echo "============================================"
echo "  City Utility Tunnel Monitoring System"
echo "  Starting Service..."
echo "============================================"
echo ""

cd "$(dirname "$0")"

echo "Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    echo "Download from: https://nodejs.org/"
    exit 1
fi

echo "Node.js is available."
echo ""

if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "Error: Failed to install dependencies."
        exit 1
    fi
    echo "Dependencies installed successfully."
    echo ""
fi

echo "Initializing database..."
node server/database/init.js
echo ""

echo "Starting server..."
echo ""
echo "============================================"
echo "  Service is running"
echo "  URL: http://localhost:3000"
echo "  Press Ctrl+C to stop"
echo "============================================"
echo ""

node server/app.js
