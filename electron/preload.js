const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Navigation from menu
  onNavigate: (callback) => {
    ipcRenderer.on('navigate', (_event, path) => callback(path));
    return () => ipcRenderer.removeAllListeners('navigate');
  },

  // Keyboard shortcuts from menu
  onShortcut: (callback) => {
    ipcRenderer.on('shortcut', (_event, action) => callback(action));
    return () => ipcRenderer.removeAllListeners('shortcut');
  },

  // Platform info
  platform: process.platform,
  isElectron: true,

  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),

  // App info
  getVersion: () => ipcRenderer.invoke('get-version'),
});
