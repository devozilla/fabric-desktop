const { contextBridge, ipcRenderer } = require('electron/renderer')

contextBridge.exposeInMainWorld('darkMode', {
  dark: () => ipcRenderer.invoke('dark-mode:enable'),
  light: () => ipcRenderer.invoke('dark-mode:disable'),
  system: () => ipcRenderer.invoke('dark-mode:system')
});

contextBridge.exposeInMainWorld("electronAPI", {
  printPdf: (data) => ipcRenderer.send("print-pdf", data)
});