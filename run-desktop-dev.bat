@echo off
REM Tristone Desktop Application Launcher for Development

echo Starting Tristone Construction Management System...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo Error: npm install failed
        pause
        exit /b 1
    )
)

REM Check if backend dependencies are installed
echo.
echo Checking Python dependencies...
python -m pip show flask >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Python dependencies...
    cd backend
    python -m pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo Error: Failed to install Python dependencies
        pause
        exit /b 1
    )
    cd ..
)

REM Start the Electron app in development mode
echo.
echo Starting Electron development environment...
call npm run electron-dev

pause
