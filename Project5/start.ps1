param(
    [switch]$SkipDocker,
    [switch]$SkipPythonDeps
)

$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectDir

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Medical FL Platform - Startup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if (-not $SkipDocker) {
    Write-Host "[1/5] Starting Docker services (MinIO, Kafka, Zookeeper)..." -ForegroundColor Yellow
    docker compose up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Warning: Docker compose failed, continuing anyway..." -ForegroundColor Red
    } else {
        Write-Host "Docker services starting..." -ForegroundColor Green
        Write-Host "Waiting 15 seconds for services to be ready..." -ForegroundColor Gray
        Start-Sleep -Seconds 15
    }
} else {
    Write-Host "[1/5] Skipping Docker services startup" -ForegroundColor Gray
}

if (-not $SkipPythonDeps) {
    Write-Host ""
    Write-Host "[2/5] Checking Python dependencies..." -ForegroundColor Yellow
    $pythonCmd = if (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { "python3" }
    & $pythonCmd -m pip install -r requirements.txt
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Warning: Some dependencies may have failed to install, continuing..." -ForegroundColor Red
    } else {
        Write-Host "Python dependencies installed successfully" -ForegroundColor Green
    }
} else {
    Write-Host "[2/5] Skipping Python dependencies check" -ForegroundColor Gray
}

Write-Host ""
Write-Host "[3/5] Creating storage directories..." -ForegroundColor Yellow
$dirs = @("storage\dicom", "storage\models", "static\css", "static\js", "templates")
foreach ($dir in $dirs) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
        Write-Host "  Created: $dir" -ForegroundColor Gray
    }
}
Write-Host "Storage directories ready" -ForegroundColor Green

Write-Host ""
Write-Host "[4/5] Initializing database..." -ForegroundColor Yellow
$pythonCmd = if (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { "python3" }
& $pythonCmd -m app.init_db
if ($LASTEXITCODE -ne 0) {
    Write-Host "Warning: Database init returned non-zero, continuing..." -ForegroundColor Red
} else {
    Write-Host "Database initialized successfully" -ForegroundColor Green
}

Write-Host ""
Write-Host "[5/5] Starting FastAPI application server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Application will be available at:" -ForegroundColor White
Write-Host "  Web UI:    http://localhost:8000" -ForegroundColor Green
Write-Host "  API Docs:  http://localhost:8000/api/docs" -ForegroundColor Green
Write-Host "  Health:    http://localhost:8000/api/health" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Test accounts:" -ForegroundColor White
Write-Host "  Admin:    admin / admin123" -ForegroundColor Gray
Write-Host "  Doctor:   doctor1 / doctor123" -ForegroundColor Gray
Write-Host "  Reviewer: reviewer1 / review123" -ForegroundColor Gray
Write-Host "  Auditor:  auditor1 / audit123" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

& $pythonCmd -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
