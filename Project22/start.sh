#!/bin/bash
echo "========================================"
echo "Biopharma R&D Data Management System"
echo "========================================"
echo ""

mkdir -p data uploads exports

echo "Building project..."
mvn clean package -DskipTests
if [ $? -ne 0 ]; then
    echo "Build failed!"
    exit 1
fi

echo ""
echo "Starting application..."
echo "Server URL: http://localhost:8080"
echo "Press Ctrl+C to stop"
echo ""
java -jar target/biopharma-rdms-1.0.0.jar
