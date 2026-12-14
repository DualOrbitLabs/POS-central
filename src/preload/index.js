import { contextBridge, ipcRenderer } from 'electron';

const posApi = Object.freeze({
  transactions: Object.freeze({
    list: () => ipcRenderer.invoke('transactions:list'),
    create: (input) => ipcRenderer.invoke('transactions:create', input),
  }),
  server: Object.freeze({
    getStatus: (options) => ipcRenderer.invoke('server:status', options),
    syncPending: () => ipcRenderer.invoke('server:sync'),
  }),
});

contextBridge.exposeInMainWorld('pos', posApi);
