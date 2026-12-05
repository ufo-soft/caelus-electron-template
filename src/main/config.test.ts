import assert from 'node:assert/strict'
import { test } from 'node:test'

import { configPath, defaultPath } from './config.js'

const HOME = '/home/u'
const XDG = '/home/u/.config/my-app/config.toml'
const DOTFILE = '/home/u/.my-app.toml'
const path = (argv: string[], env: Record<string, string>, ...present: string[]) =>
  configPath('my-app', argv, env, HOME, (p) => present.includes(p))

test('a custom path wins even when missing: flag, then environment', () => {
  assert.equal(path(['electron', '.', '--config', 'a.toml'], { MY_APP_CONFIG: 'b.toml' }, XDG), 'a.toml')
  assert.equal(path(['app', '--config=a.toml'], {}), 'a.toml')
  assert.equal(path(['app', '--inspect=5858'], { MY_APP_CONFIG: 'b.toml' }, XDG), 'b.toml')
})

test('otherwise the first standard path that exists: XDG, then the home dotfile', () => {
  assert.equal(path(['app'], {}, XDG, DOTFILE), XDG)
  assert.equal(path(['app'], {}, DOTFILE), DOTFILE)
  assert.equal(path(['app'], {}), undefined)
  // a flag with no value is not a path
  assert.equal(path(['app', '--config'], {}, DOTFILE), DOTFILE)
})

test('XDG_CONFIG_HOME moves the XDG path', () => {
  assert.equal(defaultPath('my-app', { XDG_CONFIG_HOME: '/x' }, HOME), '/x/my-app/config.toml')
  assert.equal(path(['app'], { XDG_CONFIG_HOME: '/x' }, '/x/my-app/config.toml', DOTFILE), '/x/my-app/config.toml')
})
