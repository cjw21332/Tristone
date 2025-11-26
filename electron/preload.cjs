const { contextBridge } = require('electron');

// Expose safe APIs to the renderer process
contextBridge.exposeInMainWorld('electron', {
  platform: process.platform,
  version: {
    electron: process.versions.electron,
    node: process.versions.node
  }
});
