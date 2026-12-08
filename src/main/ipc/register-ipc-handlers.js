import { ipcMain } from 'electron';
import { transactionService } from '../services/transaction-service.js';
import { serverSyncService } from '../services/server-sync-service.js';

export function registerIpcHandlers() {
  ipcMain.handle('transactions:list', () => transactionService.list());
  ipcMain.handle('transactions:create', (_event, input) => transactionService.create(input));
  ipcMain.handle('server:status', () => serverSyncService.getStatus());
  ipcMain.handle('server:sync', () => serverSyncService.syncPending());
}
