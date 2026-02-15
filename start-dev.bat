@echo off
echo ========================================
echo AutoSupport - Development Server Setup
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] Checking Node.js installation...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    pause
    exit /b 1
)

echo.
echo [2/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)

echo.
echo [3/3] Starting Next.js development server...
echo.
echo ========================================
echo Server will start on http://localhost:3000
echo Press Ctrl+C to stop the server
echo ========================================
echo.

call npm run dev
