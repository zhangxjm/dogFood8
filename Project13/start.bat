@echo off
chcp 65001 >nul
echo ========================================
echo  Edu Metaverse Classroom - Startup
echo ========================================
echo.

echo [1/4] Checking Node.js environment...
node --version
if errorlevel 1 (
    echo ERROR: Node.js not found. Please install Node.js 18+
    exit /b 1
)

echo.
echo [2/4] Installing dependencies...
if not exist "node_modules" (
    call npm install
)

echo.
echo [3/4] Initializing database...
call npm run init:db

echo.
echo [4/4] Building signaling server...
call npm run build:signaling

echo.
echo ========================================
echo  Starting services...
echo  Next.js:    http://localhost:3000
echo  Signaling:  http://localhost:3001
echo ========================================
echo.

call npm run dev
