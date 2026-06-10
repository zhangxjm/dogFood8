@echo off
setlocal enabledelayedexpansion

echo ========================================
echo   Power Dispatch System - Start Script
echo ========================================
echo.

cd /d "%~dp0"

REM Check Java
where java >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Java not found. Please install JDK 17+ and set JAVA_HOME.
    pause
    exit /b 1
)

for /f "tokens=3" %%v in ('java -version 2^>^&1 ^| findstr /i "version"') do (
    set JAVA_VER=%%~v
)
echo [INFO] Java version: !JAVA_VER!

REM Check Maven
where mvn >nul 2>nul
set HAS_MVN=!errorlevel!

REM Check Docker & Start middleware
where docker >nul 2>nul
if !errorlevel! equ 0 (
    docker info >nul 2>nul
    if !errorlevel! equ 0 (
        echo [INFO] Starting Docker middleware...
        docker compose up -d elasticsearch 2>nul
        echo [INFO] Docker containers started (Elasticsearch on 9200)
    )
) else (
    echo [WARN] Docker not found. Elasticsearch search disabled (app will run without ES).
)

REM Create data directory
if not exist "data" mkdir data
echo [INFO] Data directory ready: data\

REM Build project
echo.
echo [INFO] Building project with Maven...
if !HAS_MVN! equ 0 (
    call mvn clean package -DskipTests
    if !errorlevel! neq 0 (
        echo [ERROR] Maven build failed!
        pause
        exit /b 1
    )
) else (
    echo [WARN] Maven not found in PATH, trying mvnw.cmd...
    if exist "mvnw.cmd" (
        call mvnw.cmd clean package -DskipTests
        if !errorlevel! neq 0 (
            echo [ERROR] Maven wrapper build failed!
            pause
            exit /b 1
        )
    ) else (
        echo [ERROR] No Maven available. Please install Maven or add to PATH.
        pause
        exit /b 1
    )
)

REM Find jar file
set JAR_FILE=
for /f "delims=" %%f in ('dir /b /s "target\*.jar" 2^>nul ^| findstr /v "sources" ^| findstr /v "javadoc" ^| findstr /v "original"') do (
    set "JAR_FILE=%%~f"
)

if not defined JAR_FILE (
    echo [ERROR] JAR file not found after build.
    pause
    exit /b 1
)

echo [INFO] JAR found: !JAR_FILE!
echo.
echo ========================================
echo   Starting Application...
echo ========================================
echo.
echo Default Login:
echo   Username: admin
echo   Password: 123456
echo.
echo Access URLs:
echo   Frontend Dashboard: http://localhost:8080/index.html
echo   Backend API Base:   http://localhost:8080/api/
echo   Health Check:       http://localhost:8080/api/health
echo   Elasticsearch API:  http://localhost:9200
echo.
echo Press Ctrl+C to stop application.
echo ========================================
echo.

REM Start Spring Boot
java -jar "!JAR_FILE!"

endlocal
