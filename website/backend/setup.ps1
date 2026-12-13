# Quick Start Script for Backend Setup
# Run this script to automatically set up the Python environment and install dependencies

param(
    [switch]$InstallOnly = $false,
    [switch]$RunBackend = $false
)

$backendDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $backendDir

Write-Host "`n" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "   CCMS Website - Backend Setup" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

# Check Python installation
Write-Host "[1/4] Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ Found: $pythonVersion`n" -ForegroundColor Green
} catch {
    Write-Host "✗ Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please download Python from: https://www.python.org/" -ForegroundColor Red
    exit 1
}

# Check MongoDB connection
Write-Host "[2/4] Checking MongoDB connection..." -ForegroundColor Yellow
try {
    $mongoTest = & mongosh --version 2>&1
    Write-Host "✓ MongoDB is installed`n" -ForegroundColor Green
} catch {
    Write-Host "⚠ MongoDB might not be installed or not in PATH" -ForegroundColor Yellow
    Write-Host "Please install MongoDB Community from: https://www.mongodb.com/try/download/community`n" -ForegroundColor Yellow
}

# Create virtual environment if it doesn't exist
Write-Host "[3/4] Setting up Python virtual environment..." -ForegroundColor Yellow
if (-not (Test-Path "$backendDir\venv")) {
    python -m venv "$backendDir\venv"
    Write-Host "✓ Virtual environment created`n" -ForegroundColor Green
} else {
    Write-Host "✓ Virtual environment already exists`n" -ForegroundColor Green
}

# Install dependencies
Write-Host "[4/4] Installing Python dependencies..." -ForegroundColor Yellow
& "$backendDir\venv\Scripts\Activate.ps1"
pip install -r "$backendDir\requirements.txt" | Out-Null
Write-Host "✓ Dependencies installed`n" -ForegroundColor Green

Write-Host "========================================" -ForegroundColor Green
Write-Host "   Setup Complete!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure MongoDB is running" -ForegroundColor White
Write-Host "2. Run the backend: python $backendDir\app.py" -ForegroundColor White
Write-Host "3. In another terminal, run the frontend: npm run dev" -ForegroundColor White
Write-Host "4. Open http://localhost:5173 in your browser`n" -ForegroundColor White

if ($RunBackend) {
    Write-Host "Starting backend..." -ForegroundColor Cyan
    Write-Host "Press Ctrl+C to stop`n" -ForegroundColor Yellow
    python "$backendDir\app.py"
}
