import { spawn } from 'node:child_process'
import type { AddressInfo } from 'node:net'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

// `vite` alone is the whole dev loop: once the server listens, Electron opens on it, and closing
// the window stops the server.
// ponytail: main and preload are compiled once by the dev script, so a change there needs a
// restart. Reach for electron-vite if that starts to hurt.
const electronDev = (): Plugin => ({
  name: 'electron-dev',
  configureServer(server) {
    server.httpServer?.once('listening', async () => {
      // outside an Electron process, the package's default export is the path to its binary.
      // Imported here so that `vite build` never needs the binary.
      const { default: electron } = await import('electron')
      const { port } = server.httpServer!.address() as AddressInfo
      const env = { ...process.env, VITE_DEV_URL: `http://localhost:${port}` }
      const child = spawn(String(electron), ['.'], { stdio: 'inherit', env })
      child.once('exit', (code) => process.exit(code ?? 0))
    })
  },
})

export default defineConfig({
  root: 'src/renderer',
  base: './', // the built page is opened from a file path, so its asset URLs must be relative
  build: { outDir: '../../dist/renderer', emptyOutDir: true },
  plugins: [vue(), electronDev()],
})
