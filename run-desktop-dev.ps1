#!/usr/bin/env pwsh

# Tristone Desktop Application Launcher for Development

Write-Host "Starting Tristone Construction Management System..." -ForegroundColor Green
Write-Host ""

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: npm install failed" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# Check if backend dependencies are installed
Write-Host ""
Write-Host "Checking Python dependencies..." -ForegroundColor Yellow

try {
    $output = python -m pip show flask 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Flask not installed"
    }
} catch {
    Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
    Push-Location backend
    python -m pip install -r requirements.txt
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: Failed to install Python dependencies" -ForegroundColor Red
        Pop-Location
        Read-Host "Press Enter to exit"
        exit 1
    }
    Pop-Location
}

# Start the Electron app in development mode
Write-Host ""
Write-Host "Starting Electron development environment..." -ForegroundColor Green
npm run electron-dev

Read-Host "Press Enter to exit"
