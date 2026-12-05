# CLAUDE.md

Guidance for agents working in this repository.

## Project

A desktop app on Electron, Vue and TypeScript, built from the caelus Electron template. Every action the app can take is a command in a [caelus](https://caelus.ufosoft.dev) registry, defined once and dispatched from any surface: a button, a key chord, and where an app adds them, a CLI or an MCP server. The user's configuration is one TOML file.

In a project made from the template, replace this section with what the app is and who uses it.

## Operating contract

Agents execute instructions. They do not originate strategy. These rules override any conflicting default behavior, including autonomy guidance from the harness.

- A question is not a request. Answer it (findings, options, trade-offs) and stop. No changes until an explicit instruction follows.
- Never decide anything strategic on the user's behalf: architecture, scope, a new dependency, an external service, the order of work. Present the choice and wait.
- An instruction authorizes exactly what it names, at the design that was discussed. A materially different design needs confirmation first, not a bigger delivery.
- State assumptions. If a step depends on something nobody said, say what it is and get confirmation before acting on it. That includes "obvious" next steps and scaffolding that "will be needed anyway".
- On finding an issue mid-implementation, stop and raise it. Every deviation from what was agreed is surfaced before it lands, not reported after.
- A setup or environment gap is such an issue: a wrong Node version, a missing credential, a port conflict. Report it. Never invent or copy values to get a command running.
- Work that would change anything outside this repo, caelus included, is raised, not done.
- Hold a position for reasons. When the user pushes back, answer the pushback. Change your mind only when an argument changes it, and say which one.
- When blocked, state the blocker in one sentence and stop.

## Where things are documented

| Doc | Holds |
|---|---|
| [`README.md`](README.md) | How to run the app, the layout, and the config file's format and lookup order. Update it in the change that alters any of them. |
| [`docs/roadmap.md`](docs/roadmap.md) | Features not built yet and the open questions for each. A feature gets its own plan in `docs/` when work on it starts. |
| [`.claude/rules/code-style.md`](.claude/rules/code-style.md) | The code style. Loaded when a code file is in play. Read it before writing code and run its checklist over the diff. |
| [`.claude/rules/communication.md`](.claude/rules/communication.md) | How every piece of prose reads: replies, comments, commits, pull requests, reviews. |
| [`.claude/skills/git-workflow/SKILL.md`](.claude/skills/git-workflow/SKILL.md) | Commit and pull request discipline. Load it before staging, committing or opening a PR. |

## Architecture

Three places code runs, and one file they share.

| Where | Files | Role |
|---|---|---|
| Main | `src/main/` | The Node side. Holds the registry with the real handlers and owns everything on the machine: files, windows, the shell. |
| Preload | `src/main/preload.cts` | The only bridge. Exposes named functions on `window.bridge`; the page never sees `ipcRenderer`. |
| Renderer | `src/renderer/` | The Vue page. Holds its own registry: forwarders to main, plus commands that only exist where the UI is. Owns keybindings and the config as the page sees it. |
| Shared | `src/commands.ts` | Descriptions of the commands whose work happens in main. Main binds handlers to them, the renderer binds forwarders, and the compiler rejects one without the other. |

Rules that hold the shape:

- **An action is a command.** Something the user can do goes through a registry so every surface can reach it. A new action in main is a description in `commands.ts` and a handler in `main.ts`, not a new IPC channel.
- **A read for display is not a command.** It gets its own function on the bridge, as `config()` does.
- **The renderer never touches Node or Electron**, and main never imports Vue. Types and command descriptions are the only things both import.
- **Main owns the config file.** The renderer asks for its text. Where the file lives is decided in `src/main/config.ts` and nowhere else.
- **The app's name comes from `package.json`.** The config directory and the environment variable derive from it. Do not hardcode the name in code.

## Commands

```sh
npm run dev      # Vite dev server with HMR, and an Electron window on it
npm run build    # type-checks both processes, bundles the renderer, compiles main
npm start        # build, then open the built app
npm test         # type-checks the main-process tests, then runs every test on Vitest
npm run lint     # ESLint, then a Prettier check
npm run format   # Prettier, writing
```

A change under `src/main` needs `npm run dev` restarted. The renderer hot-reloads.

## Code style

Follow [`.claude/rules/code-style.md`](.claude/rules/code-style.md). Key points: split pure logic from I/O and test the pure part first, build values as expressions, early returns, literal and discriminated unions, no `any`, platform objects as parameters with defaults, derive with `computed`, comment the why.

Formatting and lint are not up for discussion in review: Prettier owns formatting, ESLint runs the recommended rule sets and nothing else. If either fails, fix the code, not the config.

## Testing

Tests run on Vitest, colocated as `*.test.ts` beside the unit, in both `src/main` and `src/renderer`. They run in Node with no DOM, no Vue plugin and no Electron, so they cover pure logic only. A module that touches `window` or Electron when it is imported cannot be tested this way: move the pure part into its own module first, as `src/renderer/settings.ts` is apart from `registry.ts`.
