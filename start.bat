@echo off
REM Tristone Deployment Startup Script for Windows
REM Runs both the Flask backend and Node.js email server

setlocal enabledelayedexpansion

echo.
echo ================================================
echo   Tristone Construction Services - Starting
echo ================================================
echo.

set NODE_ENV=production
set PYTHONUNBUFFERED=1
set EMAIL_SERVER_PORT=5000
set FLASK_PORT=5001

echo [1/3] Starting Node.js Email Server...
start "Tristone Email Server" cmd /k "node src/emailServer.js"
echo [✓] Email server started
echo     Waiting for email server to be ready...
timeout /t 3

echo.
echo [2/3] Verifying email server health...
for /L %%i in (1,1,30) do (
    curl -s http://localhost:%EMAIL_SERVER_PORT%/health >nul 2>&1
    if !errorlevel! equ 0 (
        echo [✓] Email server is healthy
        goto email_ok
    )
    if %%i lss 30 (
        echo     Attempt %%i/30... retrying...
        timeout /t 1 /nobreak
    )
)
echo [✗] Email server verification timeout. Continuing...

:email_ok
echo.
echo [3/3] Starting Flask Backend...
start "Tristone Flask Backend" cmd /k "cd /d backend && python app.py"
echo [✓] Flask server started

echo.
echo ================================================
echo   Services Started Successfully!
echo ================================================
echo.
echo   📧 Email Server: http://localhost:%EMAIL_SERVER_PORT%/health
echo   🔗 API Server: http://localhost:%FLASK_PORT%/api
echo.
echo   You can now access:
echo   - Email Service API: http://localhost:%EMAIL_SERVER_PORT%/api/email
echo   - Flask Backend: http://localhost:%FLASK_PORT%/api
echo.

pause
