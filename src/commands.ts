import type { Commands } from '@ufo-soft/caelus'

/** The commands whose work happens in Electron main, described once. Main binds the real
 *  handlers; the renderer binds forwarders to these same descriptions. */
export const commands = {
  openConfig: { description: 'Open the config file, creating it if there is none', parameters: [] },
} satisfies Commands
