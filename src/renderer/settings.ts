// The app's own keys in the config file, beside caelus's [bindings].
import { parse } from 'smol-toml'

/** Theme name to CSS color-scheme value. */
export const THEMES = { system: 'light dark', light: 'light', dark: 'dark' } as const

export interface Settings {
  readonly theme: keyof typeof THEMES
}

/** Settings from config text that already parsed. A missing or invalid value is its default. */
export function settingsOf(text: string): Settings {
  const { theme } = parse(text)
  // hasOwn, not `in`: "toString" is a property of every object and is not a theme
  const isTheme = typeof theme === 'string' && Object.hasOwn(THEMES, theme)
  return { theme: isTheme ? (theme as Settings['theme']) : 'system' }
}
