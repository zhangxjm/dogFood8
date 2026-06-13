@echo off
setlocal EnableDelayedExpansion

echo ============================================
echo  Supply Chain Finance System - Startup
echo ============================================
echo.

where java >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Java not found. Please install JDK 17+
    goto :eof
)
echo [OK] Java found

where mvn >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Maven not found. Please install Maven 3.6+
    goto :eof
)
echo [OK] Maven found

echo.
echo [Step 1/5] Creating data directories...
if not exist "data" mkdir data
if not exist "data\temp" mkdir data\temp
echo [OK] Data directory ready

echo.
echo [Step 2/5] Building all modules...
call mvn clean package -DskipTests -q
if %ERRORLEVEL% NEQ 0 (
    echo [WARN] Maven clean failed (jars may be locked), trying package only...
    call mvn package -DskipTests -q
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Maven build failed!
        goto :eof
    )
)
echo [OK] Build successful

echo.
echo [Step 3/5] Killing existing Java processes (keeping IDE)...
powershell -ExecutionPolicy Bypass -Command "Get-Process java -ErrorAction SilentlyContinue | Where-Object { $_.Id -ne $pid } | ForEach-Object { $w = Get-WmiObject Win32_Process -Filter ('ProcessId=' + $_.Id) -ErrorAction SilentlyContinue; if (-not ($w -and $w.CommandLine -like '*redhat.java*')) { Stop-Process -Id $_.Id -Force } }"
timeout /t 3 /nobreak >nul

echo.
echo [Step 4/5] Starting all backend services via PowerShell...
powershell -ExecutionPolicy Bypass -Command ^
  "$dataDir = (Resolve-Path 'data').Path;" ^
  "$tempDir = $dataDir + '\temp';" ^
  "$services = @(" ^
    "@{Jar='eureka-server\target\eureka-server-1.0.0.jar'; Port=8761; Name='Eureka'; Wait=18}," ^
    "@{Jar='gateway-server\target\gateway-server-1.0.0.jar'; Port=8080; Name='Gateway'; Wait=12}," ^
    "@{Jar='core-enterprise-service\target\core-enterprise-service-1.0.0.jar'; Port=8081; Name='Core'; Wait=12}," ^
    "@{Jar='distributor-service\target\distributor-service-1.0.0.jar'; Port=8082; Name='Distributor'; Wait=12}," ^
    "@{Jar='logistics-service\target\logistics-service-1.0.0.jar'; Port=8083; Name='Logistics'; Wait=12}," ^
    "@{Jar='risk-control-service\target\risk-control-service-1.0.0.jar'; Port=8084; Name='Risk'; Wait=12}," ^
    "@{Jar='asset-confirmation-service\target\asset-confirmation-service-1.0.0.jar'; Port=8085; Name='Asset'; Wait=12}," ^
    "@{Jar='canal-sync-service\target\canal-sync-service-1.0.0.jar'; Port=8086; Name='Canal'; Wait=12}" ^
  ");" ^
  "foreach ($s in $services) {" ^
    "$out = $dataDir + '\svc_' + $s.Name + '_' + $s.Port + '.log';" ^
    "$err = $dataDir + '\svc_' + $s.Name + '_' + $s.Port + '_err.log';" ^
    "Start-Process -FilePath 'java' -ArgumentList ('-Djava.io.tmpdir=' + $tempDir), '-jar', $s.Jar -RedirectStandardOutput $out -RedirectStandardError $err -WindowStyle Hidden;" ^
    "Write-Host ('  Started ' + $s.Name + ' port=' + $s.Port);" ^
    "Start-Sleep -Seconds $s.Wait" ^
  "}" ^
  "Write-Host 'All 8 backend services started'"
echo [OK] Backend services started

echo.
echo [Step 5/5] Starting Frontend (port 3000)...
cd scf-frontend
if not exist "node_modules" (
    echo [INFO] Installing npm dependencies...
    call npm install --legacy-peer-deps
)
start "SCF-Frontend" cmd /c "npm run serve"
cd ..
echo [OK] Frontend starting...

echo.
echo ============================================
echo  All services are starting!
echo ============================================
echo.
echo  Frontend:       http://localhost:3000
echo  API Gateway:    http://localhost:8080
echo  Eureka:         http://localhost:8761
echo  Core Service:   http://localhost:8081
echo  Distributor:    http://localhost:8082
echo  Logistics:      http://localhost:8083
echo  Risk Control:   http://localhost:8084
echo  Asset Confirm:  http://localhost:8085
echo  Canal Sync:     http://localhost:8086
echo.
echo  Backend logs:   data\svc_*.log
echo.
echo  Default Login: admin / admin123
echo ============================================

echo.
echo [INFO] Waiting 30 seconds for services to initialize...
timeout /t 30 /nobreak >nul

echo.
echo [INFO] Checking service ports...
powershell -ExecutionPolicy Bypass -Command ^
  "@(8761,8080,8081,8082,8083,8084,8085,8086) | ForEach-Object {" ^
    "try { $t = New-Object System.Net.Sockets.TcpClient; $t.Connect('127.0.0.1', $_); $t.Close(); Write-Host ('  Port ' + $_ + ': OK') }" ^
    "catch { Write-Host ('  Port ' + $_ + ': NOT READY (may need more time)') }" ^
  "}"

echo.
echo [DONE] Startup process completed.
echo Press any key to exit this window (services will keep running)...
pause >nul
