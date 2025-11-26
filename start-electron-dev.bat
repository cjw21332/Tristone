@echo off
REM Start Vite dev server in background and wait for it to be ready
START "Vite Dev" cmd /k npm run dev

REM Wait for the server to be ready (checking if port 5173 is listening)
:WAIT_LOOP
timeout /t 1 /nobreak > nul
netstat -ano | findstr :5173 > nul
if errorlevel 1 goto WAIT_LOOP

REM Start Electron
npm run electron
