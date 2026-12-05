import { expect, test } from 'vitest'

import { configPath, defaultPath } from './config.js'

const HOME = '/home/u'
const XDG = '/home/u/.config/my-app/config.toml'
const DOTFILE = '/home/u/.my-app.toml'
const path = (argv: string[], env: Record<string, string>, ...present: string[]) =>
  configPath('my-app', argv, env, HOME, (p) => present.includes(p))

test('a custom path wins even when missing: flag, then environment', () => {
  expect(path(['electron', '.', '--config', 'a.toml'], { MY_APP_CONFIG: 'b.toml' }, XDG)).toBe('a.toml')
  expect(path(['app', '--config=a.toml'], {})).toBe('a.toml')
  expect(path(['app', '--inspect=5858'], { MY_APP_CONFIG: 'b.toml' }, XDG)).toBe('b.toml')
})

test('otherwise the first standard path that exists: XDG, then the home dotfile', () => {
  expect(path(['app'], {}, XDG, DOTFILE)).toBe(XDG)
  expect(path(['app'], {}, DOTFILE)).toBe(DOTFILE)
  expect(path(['app'], {})).toBeUndefined()
  // a flag with no value is not a path
  expect(path(['app', '--config'], {}, DOTFILE)).toBe(DOTFILE)
})

test('XDG_CONFIG_HOME moves the XDG path', () => {
  expect(defaultPath('my-app', { XDG_CONFIG_HOME: '/x' }, HOME)).toBe('/x/my-app/config.toml')
  expect(path(['app'], { XDG_CONFIG_HOME: '/x' }, '/x/my-app/config.toml', DOTFILE)).toBe('/x/my-app/config.toml')
})
