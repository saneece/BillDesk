'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desk', { do: (n, a) => ipcRenderer.invoke('do', String(n), a), onPage: f => { ipcRenderer.on('page', (_e, s) => f(s)); }, onVault: f => { ipcRenderer.on('vault', () => f()); } });
