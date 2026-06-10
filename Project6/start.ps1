$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Edge Gateway Management System" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

try {
    $goVersion = go version
    Write-Host "[INFO] Go detected: $goVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Go is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Go 1.21+ from https://golang.org/dl/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

if (-not (Test-Path "data")) {
    Write-Host "[INFO] Creating data directories..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "data" -Force | Out-Null
    New-Item -ItemType Directory -Path "data\cache" -Force | Out-Null
    New-Item -ItemType Directory -Path "data\offline_queue" -Force | Out-Null
}

if (-not (Test-Path "go.sum")) {
    Write-Host "[INFO] Downloading Go dependencies..." -ForegroundColor Yellow
    go mod tidy
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to download dependencies" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "[INFO] Building application..." -ForegroundColor Yellow
go build -o edge-gateway-server.exe ./cmd/server
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Build failed" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Starting Edge Gateway Server" -ForegroundColor Green
Write-Host "  Web UI: http://localhost:8080" -ForegroundColor Green
Write-Host "  Press Ctrl+C to stop" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

$env:SERVER_PORT = "8080"
$env:DATABASE_PATH = "./data/edge_gateway.db"
$env:CACHE_DIR = "./data/cache"
$env:ETCD_ENDPOINTS = "localhost:2379"

.\edge-gateway-server.exe
