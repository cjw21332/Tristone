const { app, BrowserWindow, Menu, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

// Check if running in development mode
const isDev = !app.isPackaged;

// Get the proper path for resources
const getResourcesPath = () => {
  return isDev ? path.join(__dirname, '..') : process.resourcesPath;
};

// Start the Flask backend
const startBackend = () => {
  return new Promise((resolve, reject) => {
    try {
      const backendPath = path.join(getResourcesPath(), 'backend');
      const pythonScript = path.join(backendPath, 'app.py');

      // Try to find Python executable
      const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';

      backendProcess = spawn(pythonCmd, [pythonScript], {
        cwd: backendPath,
        stdio: 'pipe',
        detached: false
      });

      // Give the backend time to start
      setTimeout(() => resolve(), 2000);

      backendProcess.on('error', (err) => {
        console.error('Failed to start backend:', err);
        dialog.showErrorBox('Backend Error', 'Failed to start the backend service. Please ensure Python is installed.');
        reject(err);
      });

      backendProcess.stdout?.on('data', (data) => {
        console.log(`Backend: ${data}`);
      });

      backendProcess.stderr?.on('data', (data) => {
        console.error(`Backend Error: ${data}`);
      });
    } catch (error) {
      reject(error);
    }
  });
};

// Create the browser window
const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      sandbox: true
    },
    icon: path.join(__dirname, '..', 'assets', 'icon.png')
  });

  const startUrl = isDev
    ? 'http://localhost:5173' // Vite dev server
    : `file://${path.join(__dirname, '..', 'dist', 'index.html')}`; // Production build

  mainWindow.loadURL(startUrl);

  // Open DevTools in development
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// Application event handlers
app.on('ready', async () => {
  try {
    // Start backend before creating window
    await startBackend();
    createWindow();
    // Remove the menu bar completely
    Menu.setApplicationMenu(null);
  } catch (error) {
    console.error('Error starting application:', error);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  // Kill backend process
  if (backendProcess) {
    try {
      if (process.platform === 'win32') {
        require('child_process').exec(`taskkill /PID ${backendProcess.pid} /T /F`);
      } else {
        backendProcess.kill('SIGTERM');
      }
    } catch (error) {
      console.error('Error killing backend process:', error);
    }
  }

  // Quit app on macOS only when explicitly closed
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On macOS, re-create window when dock icon is clicked
  if (mainWindow === null) {
    createWindow();
  }
});

// Handle any uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  dialog.showErrorBox('Application Error', 'An unexpected error occurred. Please restart the application.');
});
