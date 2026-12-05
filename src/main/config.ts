// Where the user's config file lives. Pure: the process's argv, environment and filesystem are
// parameters with defaults, so the lookup order is testable without touching any of them.
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

/** The XDG location: where a new config file is created when none exists. */
export const defaultPath = (app: string, env = process.env, home = homedir()): string =>
  join(env.XDG_CONFIG_HOME || join(home, '.config'), app, 'config.toml')

/** The environment variable naming a custom path: `my-app` reads `MY_APP_CONFIG`. */
export const envName = (app: string): string => `${app.toUpperCase().replace(/\W/g, '_')}_CONFIG`

/** The config file in effect, or undefined when there is none. A custom path wins and is returned
 *  even if missing, so a typo is a read error and not a silent fallback: `--config`, then the
 *  environment. Otherwise the first that exists of the XDG path and `~/.<app>.toml`. */
export function configPath(
  app: string,
  argv: readonly string[] = process.argv,
  env = process.env,
  home = homedir(),
  exists: (path: string) => boolean = existsSync,
): string | undefined {
  // not strict: argv also carries Chromium's switches and, in development, Electron's own arguments
  const { config } = parseArgs({ args: [...argv], options: { config: { type: 'string' } }, strict: false }).values
  if (typeof config === 'string') return config
  return env[envName(app)] || [defaultPath(app, env, home), join(home, `.${app}.toml`)].find(exists)
}
