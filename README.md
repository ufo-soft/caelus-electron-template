# caelus-electron-template

A starting point for desktop apps: Electron, Vue, TypeScript, and
[caelus](https://caelus.ufosoft.dev) for commands and keybindings.

```sh
npm install
npm run dev     # Vite dev server with HMR, and an Electron window on it
npm start       # build, then open the built app
npm test        # Vitest over every *.test.ts, after type-checking the tests
npm run lint    # ESLint and a Prettier check; npm run format fixes the formatting
```

A change under `src/main` needs `npm run dev` restarted. The renderer hot-reloads.

## Starting a project from the template

Create the new repository from this one, clone it, then:

```sh
npm install
npm run rename             # takes the name from the repository
npm run rename -- my-app   # or names it explicitly
```

Every mention of the template's name in a tracked file becomes the new name, including the config
paths and environment variable below. Review the diff, then delete `scripts/rename.*` and the
`rename` script in `package.json`.

`CLAUDE.md`, `.claude/` and `docs/roadmap.md` are written to carry over as they are. Replace the
Project section of `CLAUDE.md` with what the app is.

## Layout

```
src/commands.ts          Commands whose work happens in main, described once.
src/main/main.ts         Electron main: the registry with the real handlers, IPC, the window.
src/main/config.ts       Where the config file is. Pure, and tested beside itself.
src/main/preload.cts     The bridge: window.bridge.send and window.bridge.config.
src/renderer/registry.ts The page's registry (forwarders to main, plus UI commands), keybindings, config state.
src/renderer/settings.ts The app's own settings, parsed from the config text.
src/renderer/App.vue     The page.
```

To add a command that runs in main, describe it in `commands.ts` and write its handler in
`main.ts`; the compiler rejects one without the other. A command that only touches the UI is
registered in `registry.ts`.

## Config

One TOML file. The first of these wins:

1. `--config <path>`
2. `$CAELUS_ELECTRON_TEMPLATE_CONFIG` (the app's name, uppercased, plus `_CONFIG`)
3. `$XDG_CONFIG_HOME/caelus-electron-template/config.toml`, with `~/.config` when the variable is unset
4. `~/.caelus-electron-template.toml`

The app's name is `name` in `package.json`, so renaming the package renames all four. Under
`npm run dev`, use the environment variable: Vite takes `--config` for itself.

```toml
theme = "dark" # system, light or dark

[bindings]
"alt+k" = "reloadConfig"
"cmd+," = "unbind"
```

`[bindings]` is caelus's [user keymap](https://caelus.ufosoft.dev/guide/keybindings), a patch over
`DEFAULTS` in `registry.ts`. Every other key is the app's own: add it to `Settings` and
`settingsOf` in `settings.ts`. The file is read at launch and again on the `reloadConfig` command; a file that
fails to read or parse leaves the running config as it was and shows the reason.
