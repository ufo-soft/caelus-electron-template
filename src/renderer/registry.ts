// The renderer's registry, its keybindings, and the user's config as the page sees it. One
// instance for the life of the page: components import what they need from here.
import { FAILED, Registry, forward } from '@ufo-soft/caelus'
import type { Outcome, Send } from '@ufo-soft/caelus'
import { keybindings } from '@ufo-soft/caelus/keybindings'
import type { Table } from '@ufo-soft/caelus/keybindings'
import { parse } from 'smol-toml'
import { shallowRef } from 'vue'

import { commands } from '../commands.js'

interface ConfigFile {
  readonly path?: string
  readonly text: string
}

// what preload.cts exposes
declare global {
  interface Window {
    bridge: { send: Send; config(): Promise<ConfigFile> }
  }
}

// --- settings: the app's own keys in the config file, beside caelus's [bindings] ----

/** Theme name to CSS color-scheme value. */
export const THEMES = { system: 'light dark', light: 'light', dark: 'dark' } as const

export interface Settings {
  readonly theme: keyof typeof THEMES
}

/** Settings from config text that already parsed. A missing or invalid value is its default. */
export function settingsOf(text: string): Settings {
  const { theme } = parse(text)
  return { theme: typeof theme === 'string' && theme in THEMES ? (theme as Settings['theme']) : 'system' }
}

// --- commands -------------------------------------------------------------------

export const registry = new Registry()

registry.register(forward(commands, (name, args) => window.bridge.send(name, args)))

// A UI command: only exists where the UI is.
registry.register({
  name: 'reloadConfig',
  command: { description: 'Re-read the config file and apply it', parameters: [] },
  handler: () => reloadConfig(),
})

// --- keybindings, with the config file as the user's keymap ---------------------

// caelus has no platform modifier, so each default is bound for macOS and for everything else
const DEFAULTS = {
  'cmd+,': 'openConfig',
  'ctrl+,': 'openConfig',
  'cmd+shift+,': 'reloadConfig',
  'ctrl+shift+,': 'reloadConfig',
}

// the last read, kept so the settings come from the same text the keymap did
let file: ConfigFile = { text: '' }

const kb = keybindings(registry, DEFAULTS, async () => (file = await window.bridge.config()).text)
const detach = kb.attach()
import.meta.hot?.dispose(detach)

export interface State {
  readonly table: Table
  readonly settings: Settings
  /** The config file in effect, if there is one. */
  readonly path?: string
  /** Why the last reload failed; empty when it succeeded. */
  readonly error: string
}

/** What the page renders. caelus has no change notification, so a reload copies its result in here. */
export const state = shallowRef<State>({ table: kb.table, settings: settingsOf(''), error: '' })

/** A failed read or parse keeps the previous table and settings and records the reason. */
async function reloadConfig(): Promise<Outcome> {
  const outcome = await kb.reload()
  state.value =
    outcome.kind === FAILED
      ? { ...state.value, error: outcome.reason }
      : { table: outcome.data, settings: settingsOf(file.text), path: file.path, error: '' }
  return outcome
}

void reloadConfig()
