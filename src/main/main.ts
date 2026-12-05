// Electron main. Holds the registry with the real handlers for commands.ts and answers the
// renderer's forwarded invokes over IPC. It also owns the config file: the renderer asks for its
// text and never touches the filesystem.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { BrowserWindow, app, ipcMain, shell } from 'electron'
import { Registry, bind, failed, ok } from '@ufo-soft/caelus'
import type { Args, Outcome } from '@ufo-soft/caelus'

import { commands } from '../commands.js'
import { configPath, defaultPath } from './config.js'

const registry = new Registry()

registry.register(
  bind(commands, {
    openConfig: async () => {
      const path = configPath(app.getName()) ?? defaultPath(app.getName())
      await mkdir(dirname(path), { recursive: true })
      await writeFile(path, '', { flag: 'a' }) // appending nothing creates a missing file and leaves an existing one alone
      const error = await shell.openPath(path)
      return error ? failed(error) : ok(path)
    },
  }),
)

/** A handler that throws becomes a failed outcome, so the renderer only ever sees outcomes. */
async function invoke(name: string, args: Args): Promise<Outcome> {
  try {
    return await registry.invoke(name, args)
  } catch (error) {
    return failed(String(error))
  }
}

async function start(): Promise<void> {
  await app.whenReady()

  ipcMain.handle('caelus:invoke', (_event, name: string, args: Args) => invoke(name, args))
  // resolved on every read, so a file created after launch is found by the next reload
  ipcMain.handle('config:read', async () => {
    const path = configPath(app.getName())
    return { path, text: path ? await readFile(path, 'utf8') : '' }
  })

  const window = new BrowserWindow({
    width: 900,
    height: 720,
    webPreferences: { preload: join(import.meta.dirname, 'preload.cjs') },
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  // set by vite.config.ts in development; a built app loads the built page
  if (process.env.VITE_DEV_URL) await window.loadURL(process.env.VITE_DEV_URL)
  else await window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}

app.on('window-all-closed', () => app.quit())

// Not awaited: Electron holds back the ready event until this module has finished loading, so a
// top-level await on it never resolves.
void start()
