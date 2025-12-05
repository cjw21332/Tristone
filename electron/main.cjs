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
        const message = data.toString().trim();
        // Filter out Flask development server warnings
        if (message.includes('WARNING: This is a development server') ||
            message.includes('Use a production WSGI server') ||
            message.includes('Restarting with') ||
            message.includes('Debugger is active') ||
            message.includes('Debugger PIN')) {
          // Silently ignore these warnings in development
          return;
        }
        // Only log actual errors
        if (message && message.length > 0) {
          console.error(`Backend Error: ${message}`);
        }
      });
    } catch (error) {
      reject(error);
    }
  });
};

// Wait for server to be ready
const waitForServer = (url, maxAttempts = 30) => {
  return new Promise((resolve) => {
    let attempts = 0;
    const checkServer = () => {
      fetch(url)
        .then(() => {
          console.log('Dev server is ready');
          resolve(true);
        })
        .catch(() => {
          attempts++;
          if (attempts < maxAttempts) {
            setTimeout(checkServer, 500);
          } else {
            console.warn('Dev server not responding, proceeding anyway');
            resolve(false);
          }
        });
    };
    checkServer();
  });
};

// Create the browser window
const createWindow = async () => {
  const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');
  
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
      sandbox: true,
      v8CacheOptions: 'none'
    },
    icon: iconPath,
    show: false // Don't show the window until ready
  });

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Disable GPU acceleration to prevent cache errors
  app.commandLine.appendSwitch('disable-gpu');
  app.commandLine.appendSwitch('disable-gpu-compositing');
  
  // Disable disk cache to prevent access denied errors
  app.commandLine.appendSwitch('disable-dev-shm-usage');
  app.commandLine.appendSwitch('no-first-run');
  app.commandLine.appendSwitch('no-default-browser-check');
  
  // Set cache directory to a temp location if needed
  app.setPath('cache', path.join(app.getPath('temp'), 'electron-cache'));

  const startUrl = isDev
    ? 'http://localhost:5173' // Vite dev server
    : `file://${path.join(__dirname, '..', 'dist', 'index.html')}`; // Production build

  // In dev mode, wait for the server to be ready before loading
  if (isDev) {
    await waitForServer(startUrl);
  }

  mainWindow.loadURL(startUrl);

  // DevTools can be opened manually with F12 or Ctrl+Shift+I in development
  // Avoid auto-opening to prevent Autofill protocol errors from DevTools

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// Application event handlers
app.on('ready', async () => {
  try {
    // Set the app name and icon for Windows taskbar
    if (process.platform === 'win32') {
      // This ensures the icon appears correctly in Windows taskbar
      app.setAppUserModelId('Tristone.ConstructionServices');
    }
    
    // Set app name for all platforms
    app.setName('Tristone Construction Services');
    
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
  if (backendProcess && !backendProcess.killed) {
    try {
      if (process.platform === 'win32') {
        // On Windows, use taskkill with proper error handling
        const { execSync } = require('child_process');
        try {
          execSync(`taskkill /PID ${backendProcess.pid} /T /F`, { stdio: 'ignore' });
        } catch (e) {
          // If taskkill fails, try just killing the process
          try {
            backendProcess.kill();
          } catch (killError) {
            // Process already dead, ignore
          }
        }
      } else {
        backendProcess.kill('SIGTERM');
      }
    } catch (error) {
      // Silently ignore errors when killing backend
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
