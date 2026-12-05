import { expect, test } from 'vitest'

import { settingsOf } from './settings.js'

test('a known theme is read from the top level of the file', () => {
  expect(settingsOf('theme = "dark"\n\n[bindings]\n"alt+k" = "reloadConfig"\n')).toEqual({ theme: 'dark' })
})

test('a missing or invalid value is its default', () => {
  expect(settingsOf('')).toEqual({ theme: 'system' })
  expect(settingsOf('theme = "neon"')).toEqual({ theme: 'system' })
  expect(settingsOf('theme = 3')).toEqual({ theme: 'system' })
  // an inherited property name is not a theme
  expect(settingsOf('theme = "toString"')).toEqual({ theme: 'system' })
})
