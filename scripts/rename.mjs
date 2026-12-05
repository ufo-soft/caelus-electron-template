// Gives a project made from the template its own name. Every mention of the template's name in a
// tracked file becomes the new one, in both spellings: my-app, and MY_APP as the prefix of the
// config environment variable.
//
//   npm run rename             the repository's name
//   npm run rename -- my-app   another name
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const TEMPLATE = 'caelus-electron-template'

/** The name becomes a package name, a config directory and an environment variable prefix. */
export const isValidName = (name) => /^[a-z0-9][a-z0-9._-]*$/.test(name)

// the same spelling src/main/config.ts derives the environment variable from
const envPrefix = (name) => name.toUpperCase().replace(/\W/g, '_')

/** The text with both spellings of `from` replaced by the matching spelling of `to`. */
export const renamed = (text, from, to) => text.replaceAll(from, to).replaceAll(envPrefix(from), envPrefix(to))

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

function repositoryName() {
  try {
    return basename(git('remote', 'get-url', 'origin').trim(), '.git')
  } catch {
    // no origin remote yet: the directory is the best name there is
    return basename(process.cwd())
  }
}

/** Rewrites one file in place; true when it changed. */
function rename(file, name) {
  const text = readFileSync(file, 'utf8')
  const next = renamed(text, TEMPLATE, name)
  if (next === text) return false
  writeFileSync(file, next)
  return true
}

function main(argv) {
  const name = argv[0] ?? repositoryName()
  if (name === TEMPLATE) return `This repository is still named ${TEMPLATE}. Pass a name: npm run rename -- my-app`
  if (!isValidName(name)) return `"${name}" is not usable: lowercase letters, digits, ".", "_" and "-" only`

  const tracked = git('ls-files', '-z').split('\0').filter(Boolean)
  // this script and its test keep the template's name: it is what they search for
  const changed = tracked.filter((file) => !file.startsWith('scripts/rename.')).filter((file) => rename(file, name))
  if (changed.length === 0) return `No tracked file mentions ${TEMPLATE}. Has this project already been renamed?`

  console.log(`Renamed to ${name} in:\n${changed.map((file) => `  ${file}`).join('\n')}`)
  console.log('Review the diff, then delete scripts/rename.* and the "rename" script in package.json.')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const error = main(process.argv.slice(2))
  if (error) {
    console.error(error)
    process.exitCode = 1
  }
}
