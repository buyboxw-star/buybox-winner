const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const path = require('path');
const express = require('express');
const axios = require('axios');

let server;
let mainWindow;
let tray;

function startServer() {
  return new Promise((resolve, reject) => {
    const app = express();
    const PORT = 3000;

    app.use(express.json());

    // Trendyol Proxy Middleware
    app.all("/api/trendyol/*", async (req, res) => {
      const { sellerId, apiKey, apiSecret, isTestMode } = req.headers;
      const targetPath = req.params[0];
      const baseUrl = isTestMode === 'true' 
        ? 'https://stageapi.trendyol.com/sapigw' 
        : 'https://api.trendyol.com/sapigw';

      const authHeader = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`;

      try {
        const response = await axios({
          method: req.method,
          url: `${baseUrl}/${targetPath}`,
          headers: {
            'Authorization': authHeader,
            'User-Agent': `${sellerId} - Self-Service`,
            'Content-Type': 'application/json'
          },
          params: req.query,
          data: req.body
        });
        res.status(response.status).json(response.data);
      } catch (error) {
        console.error("Trendyol Proxy Error:", error.message);
        res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
      }
    });

    // Serve static files from dist
    const distPath = path.join(__dirname, '..', 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });

    server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
      resolve();
    });

    server.on('error', (error) => {
      console.error('Server error:', error);
      reject(error);
    });
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Boybox Winner',
    show: false, // Başlangıçta gösterme
    autoHideMenuBar: true, // Menü çubuğunu otomatik gizle
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.cjs')
    },
    icon: path.join(__dirname, '..', 'icon.ico')
  });

  // Pencere kapatıldığında gizle, uygulamayı kapatma
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      
      // Sistem tepsisi bildirimi göster
      if (tray) {
        tray.displayBalloon({
          icon: nativeImage.createFromPath(path.join(__dirname, '..', 'icon.ico')),
          title: 'Boybox Winner',
          content: 'Program sistem tepsisinde çalışmaya devam ediyor.'
        });
      }
    }
  });

  // Load the app from the built-in server with retry logic
  let retryCount = 0;
  const maxRetries = 5;
  
  function loadApp() {
    mainWindow.loadURL('http://localhost:3000').catch(() => {
      if (retryCount < maxRetries) {
        retryCount++;
        console.log(`Retry ${retryCount}/${maxRetries} - waiting for server...`);
        setTimeout(loadApp, 1000);
      } else {
        console.error('Failed to load app after multiple retries');
        // Show error page
        mainWindow.loadURL('data:text/html,<html><body><h1>Server Error</h1><p>Could not connect to the server. Please restart the application.</p></body></html>');
      }
    });
  }

  // Handle page load errors
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('Page load failed:', errorCode, errorDescription);
    if (retryCount < maxRetries) {
      retryCount++;
      setTimeout(loadApp, 2000);
    }
  });

  loadApp();
  
  // Pencere hazır olduğunda göster
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

function createTray() {
  // Tray ikonu oluştur
  const iconPath = path.join(__dirname, '..', 'icon.ico');
  const trayIcon = nativeImage.createFromPath(iconPath);
  
  // İkon boyutunu ayarla (sistem tepsisi için uygun boyut)
  trayIcon.setTemplateImage(true);
  
  tray = new Tray(trayIcon);
  tray.setToolTip('Boybox Winner - Fiyat Takip Sistemi');
  
  // Context menü oluştur
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Göster',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      }
    },
    { type: 'separator' },
    {
      label: 'Çıkış',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);
  
  tray.setContextMenu(contextMenu);
  
  // Çift tıklama ile pencereyi göster
  tray.on('double-click', () => {
    mainWindow.show();
    mainWindow.focus();
  });
}

async function initializeApp() {
  try {
    // Start the Express server first
    await startServer();
    
    // Create the window after server is ready
    createWindow();
    
    // Create system tray
    createTray();
  } catch (error) {
    console.error('Failed to initialize app:', error);
    app.quit();
  }
}

app.whenReady().then(initializeApp);

app.on('window-all-closed', () => {
  // Windows'ta sistem tepsisi olduğu için uygulamayı kapatma
  if (process.platform !== 'darwin') {
    // Sadece kullanıcı çıkış yaparsa kapat
    if (app.isQuitting) {
      if (server) {
        server.close();
      }
      app.quit();
    }
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (server) {
    server.close();
  }
});
