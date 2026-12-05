# Roadmap

What the template does not do yet, and what has to be decided before each piece can be built.

This is a list of outcomes and open questions. It holds no designs: a feature gets its own plan in `docs/` when work on it starts, and the questions here are answered there, with what is known at that point. The order below is not a priority order. None has been set.

## What exists

- An Electron app with a Vue renderer, in TypeScript, with a dev loop that hot-reloads the page.
- Commands in a caelus registry: described once, handled in main, forwarded from the renderer, with commands that only exist in the UI registered beside them.
- One TOML config file, found at a custom path or at the standard dotfile locations, holding keybindings and the app's own settings. It is read at launch and on a manual reload. A file that fails to read or parse leaves the running config in place and shows the reason.

## Features

### Live config reload

A change to the config file on disk takes effect in the running app without the user asking for a reload.

Open questions:

- Which changes can apply live, and which need a restart or a new window?
- What does the user see when a saved file is invalid, given the app keeps the previous config?
- An editor saves in several steps. What counts as one change?
- With more than one window, does every window apply the change at the same moment?
- Does this replace the manual reload command or sit beside it?

### Config editor

The user changes settings and keybindings inside the app, and the file stays the source of truth.

Depends on live config reload for the direction from file to app.

Open questions:

- Does the app write the user's file at all? A hand-written file has comments and an order the user chose, and both have to survive a write.
- If the file and the editor disagree, which wins?
- Is the editor a form over known settings, a text editor over the file, or both?
- How does the editor show a keybinding conflict, or a binding to a command that does not exist?
- When the config came from a custom path, does the editor write there?

### Vi keys in text inputs

Text inputs accept vi-style modal editing, and the keys involved are configurable through the same keymap as every other binding.

Known:

- The caelus key listener has no notion of focus. A bound chord fires inside a text field too.
- caelus has no chord sequences (`d d`, `c i w`) and no modes. Both are listed as unsupported in its docs.
- This may be a new caelus module, not template code. That decision belongs to caelus.

Open questions:

- How much of vi: motions and operators only, or also counts, registers, text objects, visual mode?
- Which inputs: single-line fields, multi-line text areas, rich editors an app brings in?
- How do modal keys coexist with app-level chords when focus is in an input?
- Where does the user see the current mode?
- Is it on by default, or a setting?
- Does an existing library cover the editing behavior, leaving only the keymap integration?

### Vue integration for caelus

Using caelus from Vue components should need no boilerplate that every app rewrites. Whether that takes a Vue plugin for caelus, a few composables in this template, or nothing is the question this template exists to answer.

Known, from building the scaffold:

- caelus has no change notification. The resolved keybinding table is replaced on reload and Vue cannot see it, so the page copies it into reactive state by hand.
- A registry has no way to remove a command. A component can register one when it mounts and cannot take it back when it unmounts.
- The keybinding table is resolved when it is built. A command registered later is not bound until the next reload.
- The config text is parsed twice: once by caelus for `[bindings]`, once by the app for its own settings.
- caelus has no platform modifier, so each default binding is declared once for macOS and once for everything else.

Open questions:

- Do commands belong to components, with a lifetime, or to the app, registered once? The answer decides whether removal is needed at all.
- Should a command be able to be present but unavailable (a disabled button, an inert chord) depending on UI state?
- What do components need to read reactively: the binding for a command, the full table, the list of commands, the outcome of the last invoke?
- How does a component show the result of a command it invoked, including a failure?
- Which of these gaps are closed in caelus, which in a Vue package for caelus, and which stay as template code?

## Electron

Not built, and each needs a decision before a commercial app ships on this.

- **Packaging, signing and updates.** Installers per platform, code signing and notarization, and how an installed app receives a new version.
- **Component tests.** Tests cover pure logic in Node. Nothing mounts a Vue component or drives the running app.
- **Main-process changes in development.** A change under `src/main` needs the dev command restarted.
- **Window and app lifecycle.** The app quits when its last window closes, on macOS too. Open: the macOS convention of staying open, restoring window size and position, and allowing one instance or several.
- **More than one window.** Each page has its own registry and keybindings. Open: what is shared between windows and what a command means when several are open.
- **Native menus.** The app uses Electron's default menu. Open: an app menu built from the registry, and menu accelerators that agree with the keymap. caelus lists menu accelerators as unsupported.
- **Settings main needs.** Main passes the config text to the renderer and reads none of it. Open: settings that apply before a window exists, such as its size.
- **Other surfaces.** The registry in main can also be served as a CLI and as an MCP server, as the caelus desktop example does. Open: whether the template ships them, and how they reach a running app's state.
- **Security posture.** The page is local content under a strict content security policy, new windows are denied, and IPC trusts the page. Open: what changes when an app loads remote content or opens external links.

## Changes this template would ask of caelus

Each is a decision for caelus, raised there. None is made here.

- A way to observe a registry and a keybinding table changing.
- Removing a registered command.
- A platform modifier, so one default covers macOS and the rest.
- Focus context, so a binding can depend on where focus is.
- Chord sequences and modes, if vi keys are built on the keymap.
- A keymap entry point that takes already-parsed config, so the app parses its file once.

## Server integration

Out of scope. The template is desktop-first and each app's server needs are its own. This is revisited when a second commercial app needs the same server-side piece the first one did.
