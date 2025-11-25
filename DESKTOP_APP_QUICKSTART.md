# Tristone Desktop Application - Quick Start Guide

## Option 1: Using Scripts (Recommended)

### Windows Users:
1. Double-click `run-desktop-dev.bat` or `run-desktop-dev.ps1` in the project folder
2. The script will automatically:
   - Install dependencies (first time only)
   - Check Python setup
   - Start the desktop application

### macOS/Linux Users:
```bash
chmod +x run-desktop-dev.ps1
./run-desktop-dev.ps1
```

## Option 2: Manual Commands

### Prerequisites:
- Node.js 14+ installed
- Python 3.8+ installed
- MongoDB running (default: localhost:27017)

### Installation (First Time Only):
```bash
# Install npm dependencies
npm install

# Install Python backend dependencies
cd backend
pip install -r requirements.txt
cd ..
```

### Development:
```bash
# Start the desktop app in development mode
npm run electron-dev
```

This will:
- Start the Vite dev server (port 5173)
- Automatically start the Flask backend (port 5000)
- Open the Electron window with hot-reload

### Production Build:
```bash
# Build and create installer
npm run electron-build

# Or just build and run the app
npm run electron-preview
```

## File Structure for Desktop App

The desktop app uses these key files:
- `electron/main.cjs` - Electron main process
- `electron/preload.cjs` - Security layer
- `package.json` - npm scripts and Electron builder config
- `index.html` - App entry point

## Backend Auto-Start

When running as a desktop app, the Flask backend automatically starts with the application. You don't need to start it separately.

## Troubleshooting

### "Python not found"
- Ensure Python is installed and in your PATH
- Try: `python --version` in terminal

### "Cannot find module 'electron'"
- Delete `node_modules` folder
- Run `npm install` again

### "MongoDB connection failed"
- Start MongoDB service
- Or update the connection string in `backend/app.py`

### Application window blank
- Check browser DevTools (F12) for errors
- Check console output for backend issues
- Try clearing Vite cache: `rm -rf .vite-dev-server`

## Development Tips

- **DevTools**: Press F12 or Ctrl+Shift+I to open developer tools
- **Reload**: Press Ctrl+R to reload the app
- **Backend Logs**: Check the terminal window for backend messages
- **Hot Reload**: Changes to React code automatically reload (usually)

## Building for Users

After running `npm run electron-build`, the installer will be in `dist_electron/`.

Share this with users - they can:
1. Download the installer
2. Run it to install the application
3. Use it without needing Node.js or Python

The installer will be named something like:
- `Tristone Construction Setup 0.0.0.exe` (Windows installer)
- `Tristone Construction 0.0.0.exe` (Portable version)

## Support

For issues:
1. Check the console output for error messages
2. Ensure all prerequisites are installed
3. Try restarting the application
4. Check the troubleshooting section above
