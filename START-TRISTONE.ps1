#!/usr/bin/env pwsh
# Tristone Construction Services - Desktop Application Launcher
# This PowerShell script starts the Tristone application

Write-Host "=======================================" -ForegroundColor Cyan
Write-Host "  Tristone Construction Services" -ForegroundColor Cyan
Write-Host "  Desktop Application Launcher" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    Write-Host "This may take a few minutes on first run..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install dependencies!" -ForegroundColor Red
        Write-Host "Please ensure Node.js is installed from https://nodejs.org/" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""
Write-Host "Starting Tristone Construction Services..." -ForegroundColor Green
Write-Host ""

# Start the application
npm run electron-dev

# Check for errors
if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "An error occurred while running the application." -ForegroundColor Red
    Write-Host "Please ensure you have Node.js installed." -ForegroundColor Yellow
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Cyan
    Read-Host "Press Enter to exit"
    exit 1
}
