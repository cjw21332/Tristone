@echo off
REM Tristone Construction Services - Desktop Application Launcher
REM This script starts the Tristone application

setlocal enabledelayedexpansion

REM Get the directory where this script is located
set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies... This may take a few minutes on first run.
    call npm install
)

REM Start the application
echo Starting Tristone Construction Services...
call npm run electron-dev

REM Pause on error
if %errorlevel% neq 0 (
    echo.
    echo An error occurred. Please ensure you have Node.js installed.
    echo You can download Node.js from: https://nodejs.org/
    pause
)
