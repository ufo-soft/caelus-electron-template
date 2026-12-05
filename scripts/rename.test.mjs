import { expect, test } from 'vitest'

import { isValidName, renamed } from './rename.mjs'

test('both spellings of the name are replaced', () => {
  const text = '"name": "caelus-electron-template" reads $CAELUS_ELECTRON_TEMPLATE_CONFIG'
  expect(renamed(text, 'caelus-electron-template', 'my-app.2')).toBe('"name": "my-app.2" reads $MY_APP_2_CONFIG')
})

test('a name has to work as a package, a directory and an environment variable', () => {
  expect(isValidName('my-app')).toBe(true)
  expect(['My App', '@scope/app', '../app', ''].filter(isValidName)).toEqual([])
})
