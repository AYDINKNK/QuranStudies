const { app, BrowserWindow, Menu, protocol, net, globalShortcut, Tray, nativeImage, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const url = require('url');

let mainWindow;
let tray = null;

// Özel protokol kaydı - app başlamadan önce çağrılmalı
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { secure: true, standard: true, supportFetchAPI: true, allowServiceWorkers: true, corsEnabled: true } }
]);

function createWindow() {
  // 'app://' protokolünü kaydet - dist klasöründen dosya servis eder
  protocol.handle('app', (request) => {
    const requestUrl = new URL(request.url);
    let filePath = requestUrl.pathname;

    // Windows için path düzeltmesi (leading slash kaldır)
    if (filePath.startsWith('/')) {
      filePath = filePath.substring(1);
    }

    // Boş path veya route path'leri için index.html döndür (SPA routing)
    // Sadece dosya uzantısı olan path'leri dosya olarak işle
    const hasFileExtension = /\.[^\/]+$/.test(filePath);
    if (filePath === '' || !hasFileExtension) {
      filePath = 'index.html';
    }

    const absolutePath = path.join(__dirname, '../dist', filePath);

    // Dosya yoksa index.html'e fallback (client-side routing için)
    if (!fs.existsSync(absolutePath)) {
      const indexPath = path.join(__dirname, '../dist', 'index.html');
      return net.fetch(url.pathToFileURL(indexPath).toString());
    }

    return net.fetch(url.pathToFileURL(absolutePath).toString());
  });

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, 'icon.ico'),
    title: 'Kuran-ı Kerim',
    backgroundColor: '#1B5E20',
    show: false, // Show when ready to avoid flash
  });

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  // Remember window size and position
  mainWindow.on('close', () => {
    if (mainWindow) {
      const bounds = mainWindow.getBounds();
      try {
        const configPath = path.join(app.getPath('userData'), 'window-state.json');
        fs.writeFileSync(configPath, JSON.stringify(bounds));
      } catch (e) {
        // Ignore
      }
    }
  });

  // Restore window state
  try {
    const configPath = path.join(app.getPath('userData'), 'window-state.json');
    if (fs.existsSync(configPath)) {
      const state = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      mainWindow.setBounds(state);
    }
  } catch (e) {
    // Use defaults
  }

  // Menü şablonu - genişletilmiş
  const menuTemplate = [
    {
      label: 'Dosya',
      submenu: [
        {
          label: 'Yeni Pencere',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            const newWindow = new BrowserWindow({
              width: 800,
              height: 600,
              webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.js'),
              },
              icon: path.join(__dirname, 'icon.ico'),
              title: 'Kuran-ı Kerim - Tefsir',
              backgroundColor: '#1B5E20',
            });
            newWindow.loadURL('app://localhost/');
          }
        },
        { type: 'separator' },
        { role: 'quit', label: 'Çıkış', accelerator: 'CmdOrCtrl+Q' }
      ]
    },
    {
      label: 'Düzen',
      submenu: [
        { role: 'undo', label: 'Geri Al' },
        { role: 'redo', label: 'Yinele' },
        { type: 'separator' },
        { role: 'cut', label: 'Kes' },
        { role: 'copy', label: 'Kopyala' },
        { role: 'paste', label: 'Yapıştır' },
        { role: 'selectAll', label: 'Tümünü Seç' },
        { type: 'separator' },
        {
          label: 'Ara...',
          accelerator: 'CmdOrCtrl+F',
          click: () => {
            mainWindow.webContents.send('shortcut', 'search');
          }
        }
      ]
    },
    {
      label: 'Görünüm',
      submenu: [
        { role: 'reload', label: 'Yenile' },
        { role: 'forceReload', label: 'Zorla Yenile' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Varsayılan Yakınlaştırma' },
        {
          label: 'Yakınlaştır',
          accelerator: 'CmdOrCtrl+=',
          role: 'zoomIn',
        },
        {
          label: 'Uzaklaştır',
          accelerator: 'CmdOrCtrl+-',
          role: 'zoomOut',
        },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Tam Ekran', accelerator: 'F11' },
        { type: 'separator' },
        { role: 'toggleDevTools', label: 'Geliştirici Araçları', accelerator: 'CmdOrCtrl+Shift+I' },
      ]
    },
    {
      label: 'Git',
      submenu: [
        {
          label: "Kur'an",
          accelerator: 'CmdOrCtrl+1',
          click: () => mainWindow.webContents.send('navigate', '/quran'),
        },
        {
          label: 'Tefsir',
          accelerator: 'CmdOrCtrl+2',
          click: () => mainWindow.webContents.send('navigate', '/tefsir'),
        },
        {
          label: 'Kartlar',
          accelerator: 'CmdOrCtrl+3',
          click: () => mainWindow.webContents.send('navigate', '/learn'),
        },
        {
          label: 'Program',
          accelerator: 'CmdOrCtrl+4',
          click: () => mainWindow.webContents.send('navigate', '/program'),
        },
        {
          label: 'Ayarlar',
          accelerator: 'CmdOrCtrl+5',
          click: () => mainWindow.webContents.send('navigate', '/settings'),
        },
      ]
    },
    {
      label: 'Ses',
      submenu: [
        {
          label: 'Oynat / Durdur',
          accelerator: 'Space',
          click: () => mainWindow.webContents.send('shortcut', 'togglePlayPause'),
        },
        {
          label: 'Sonraki Ayet',
          accelerator: 'Right',
          click: () => mainWindow.webContents.send('shortcut', 'nextVerse'),
        },
        {
          label: 'Önceki Ayet',
          accelerator: 'Left',
          click: () => mainWindow.webContents.send('shortcut', 'prevVerse'),
        },
        { type: 'separator' },
        {
          label: 'Yer İmi Ekle',
          accelerator: 'CmdOrCtrl+B',
          click: () => mainWindow.webContents.send('shortcut', 'bookmark'),
        },
      ]
    },
    {
      label: 'Yardım',
      submenu: [
        {
          label: 'Hakkında',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Kuran-ı Kerim',
              message: 'Kuran-ı Kerim v1.0.0',
              detail: 'Kur\'an okuma ve öğrenme uygulaması\n\nKaynak: Tanzil.net doğrulanmış metin\nGeliştirici: Next Linear Quran',
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(menuTemplate);
  Menu.setApplicationMenu(menu);

  // System tray
  try {
    const iconPath = path.join(__dirname, 'icon.ico');
    if (fs.existsSync(iconPath)) {
      tray = new Tray(iconPath);
      const trayMenu = Menu.buildFromTemplate([
        {
          label: 'Göster',
          click: () => {
            mainWindow.show();
            mainWindow.focus();
          }
        },
        {
          label: 'Gizle',
          click: () => mainWindow.hide(),
        },
        { type: 'separator' },
        {
          label: 'Çıkış',
          click: () => app.quit(),
        }
      ]);
      tray.setToolTip('Kuran-ı Kerim');
      tray.setContextMenu(trayMenu);

      tray.on('double-click', () => {
        mainWindow.show();
        mainWindow.focus();
      });
    }
  } catch (e) {
    console.warn('Tray creation failed:', e);
  }

  // Production'da app:// protokolü ile yükle - root path kullan
  mainWindow.loadURL('app://localhost/');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC Handlers - window controls from preload
ipcMain.on('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('window-maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('get-version', () => {
  return app.getVersion();
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Clean up tray on quit
app.on('before-quit', () => {
  if (tray) {
    tray.destroy();
    tray = null;
  }
});
