import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Expose any needed APIs here
  getVersion: () => process.versions.electron,
  getPlatform: () => process.platform
});
