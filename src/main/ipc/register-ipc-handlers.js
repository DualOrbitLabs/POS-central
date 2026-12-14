// src/main/ipc/register-ipc-handlers.js
import { ipcMain } from 'electron';
import { transactionService } from '../services/transaction-service.js';
import { serverSyncService } from '../services/server-sync-service.js';

export function registerIpcHandlers() {
  // Register transaction handlers
  ipcMain.handle('transactions:list', () => transactionService.list());
  ipcMain.handle('transactions:create', (_event, input) => transactionService.create(input));

  // Register server handlers
  ipcMain.handle('server:status', (_event, options) => serverSyncService.getStatus(options));
  ipcMain.handle('server:sync', () => serverSyncService.syncPending());
}
