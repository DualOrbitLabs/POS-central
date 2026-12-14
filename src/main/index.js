import { app, BrowserWindow } from 'electron';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerIpcHandlers } from './ipc/register-ipc-handlers.js';
import { initCacheStore } from './services/caching-service.js';
import { serverSyncService } from './services/server-sync-service.js';

const currentDirectory = fileURLToPath(new URL('.', import.meta.url));
export const appVer = process.env.APP_VERSION || app.getVersion();

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: '#f4f6f8',
    webPreferences: {
      preload: join(currentDirectory, '../preload/index.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  if (process.env.ELECTRON_RENDERER_URL) {
    window.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    window.loadFile(join(currentDirectory, '../renderer/index.html'));
  }
}

app.whenReady().then(async () => {
  await initCacheStore();
  registerIpcHandlers();
  serverSyncService.startAutoSync();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  serverSyncService.stopAutoSync();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
