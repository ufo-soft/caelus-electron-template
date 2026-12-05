// Exposes two functions to the page: send(name, args) -> Promise<Outcome>, the renderer's `send`
// for forward(), and config() -> Promise<{ path?, text }>, the user's config file as it is on
// disk now. The page never sees ipcRenderer.
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('bridge', {
  send: (name: string, args: unknown) => ipcRenderer.invoke('caelus:invoke', name, args),
  config: () => ipcRenderer.invoke('config:read'),
})
