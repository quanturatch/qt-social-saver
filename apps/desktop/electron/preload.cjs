const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("savery", {
  probe: (url) => ipcRenderer.invoke("probe", url),
  startDownloads: (specs) => ipcRenderer.invoke("start-downloads", specs),
  cancel: (id) => ipcRenderer.invoke("cancel", id),
  listJobs: () => ipcRenderer.invoke("list-jobs"),
  clearHistory: () => ipcRenderer.invoke("clear-history"),
  getSettings: () => ipcRenderer.invoke("get-settings"),
  setSettings: (value) => ipcRenderer.invoke("set-settings", value),
  pickDirectory: () => ipcRenderer.invoke("pick-directory"),
  showPath: (target) => ipcRenderer.invoke("show-path", target),
  engineStatus: () => ipcRenderer.invoke("engine-status"),
  engineUpdate: (request) => ipcRenderer.invoke("engine-update", request),
  onJob(callback) {
    const listener = (_event, job) => callback(job);
    ipcRenderer.on("job", listener);
    return () => ipcRenderer.removeListener("job", listener);
  },
});
