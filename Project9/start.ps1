# Judicial Evidence System - Startup Script (Windows PowerShell)
# This script starts all services for the judicial blockchain evidence system

param(
    [switch]$SkipDocker = $false,
    [switch]$SkipGateway = $false,
    [int]$Port = 8000
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $ScriptDir "backend"
$GatewayDir = Join-Path $ScriptDir "gateway"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Judicial Evidence System Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Start Docker services
if (-not $SkipDocker) {
    Write-Host "[1/5] Starting Docker services..." -ForegroundColor Yellow
    $dockerComposeFile = Join-Path $ScriptDir "docker-compose.yml"
    
    if (Test-Path $dockerComposeFile) {
        try {
            Set-Location $ScriptDir
            docker-compose up -d
            Write-Host "Docker services started successfully" -ForegroundColor Green
        } catch {
            Write-Host "Warning: Failed to start Docker services. Continuing without Docker..." -ForegroundColor Yellow
        }
    } else {
        Write-Host "docker-compose.yml not found, skipping Docker" -ForegroundColor Yellow
    }
} else {
    Write-Host "[1/5] Skipping Docker services" -ForegroundColor Gray
}
Write-Host ""

# Step 2: Check Python
Write-Host "[2/5] Checking Python environment..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "Python version: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Python not found" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: Install Python dependencies
Write-Host "[3/5] Installing Python dependencies..." -ForegroundColor Yellow
$requirementsFile = Join-Path $BackendDir "requirements.txt"
if (Test-Path $requirementsFile) {
    Set-Location $BackendDir
    pip install django djangorestframework django-cors-headers neo4j Pillow requests python-dateutil
    Write-Host "Python dependencies installed" -ForegroundColor Green
} else {
    Write-Host "requirements.txt not found" -ForegroundColor Yellow
}
Write-Host ""

# Step 4: Initialize database
Write-Host "[4/5] Initializing database..." -ForegroundColor Yellow
Set-Location $BackendDir

try {
    python manage.py migrate --noinput
    Write-Host "Database migration completed" -ForegroundColor Green
} catch {
    Write-Host "Warning: Database migration failed" -ForegroundColor Yellow
}

try {
    python init_data.py
    Write-Host "Sample data initialized" -ForegroundColor Green
} catch {
    Write-Host "Warning: Sample data initialization failed" -ForegroundColor Yellow
}
Write-Host ""

# Step 5: Start Django server
Write-Host "[5/5] Starting Django development server on port $Port..." -ForegroundColor Yellow
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  System Startup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Access URLs:" -ForegroundColor White
Write-Host "  Main System:  http://localhost:$Port/" -ForegroundColor White
Write-Host "  Admin Panel:  http://localhost:$Port/admin/" -ForegroundColor White
Write-Host "  Neo4j:        http://localhost:7474/" -ForegroundColor White
Write-Host "  API Gateway:  http://localhost:8080/" -ForegroundColor White
Write-Host ""
Write-Host "Default Accounts:" -ForegroundColor White
Write-Host "  Django Admin: admin / admin123" -ForegroundColor White
Write-Host "  Neo4j:        neo4j / password123" -ForegroundColor White
Write-Host ""

python manage.py runserver "0.0.0.0:$Port"
