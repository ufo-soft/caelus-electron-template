---
paths:
  - "**/*.{ts,cts,mts,js,mjs,vue}"
---

# Code style

The goal is code a tired person reads once and understands: what comes in, what it becomes, where it goes. When the clever version and the boring version both work, write the boring one.

The second goal is testability, and the same rules serve it. Small pure functions with a thin shell around the I/O are easy to read and easy to test. If a piece of logic can't be tested with inputs and one assertion, it needs to be extracted.

## Before you write

1. **Split pure from I/O.** Name the pure decision (inputs in, a value out) and the thin shell that performs the effect (a file read, an IPC call, a DOM write).
2. **Write the failing test first** for anything pure. Red, green, refactor. Watch it fail on the assertion, not on a missing import.
3. **Keep the wiring files thin.** `src/main/main.ts`, `src/main/preload.cts`, `src/renderer/main.ts` and `App.vue` compose and forward. A decision, a branch or a piece of bookkeeping goes into an extracted, tested module, never inline in an IPC handler or a DOM handler.

## Data flow

- **Expressions over mutation.** Build a value in one expression. A `map`, `filter` or spread says what the result is; a loop that pushes into an accumulator makes the reader simulate it.
- **`const` by default.** A `let` tells the reader a value changes over time, so there has to be a reason.
- **A loop is right when there is real work per item**, or an early exit `every` and `some` can't express. Pick the shape that reads as data flow.
- **Name the intermediates of a long chain** at the points where the data becomes something else.

```ts
// Before: the reader runs the loop in their head
const mods = new Set<string>()
for (const token of tokens) {
  const mod = ALIASES[token] ?? token
  if (!MODIFIERS.includes(mod)) return ''
  mods.add(mod)
}

// After: three facts
const mods = tokens.map((t) => ALIASES[t] ?? t)
if (!mods.every(isModifier)) return ''
return chord(mods, key)
```

## Control flow

- **Early returns over `else`.** Handle the edge case and exit. Never nest the happy path.
- **One level of nesting** for `?.`, ternaries and callbacks. A second level means a named variable, a helper, or an early return. A ternary that computes one value is fine; a nested ternary is not.
- **`async`/`await` with `try`/`catch`**, never `.then().catch()`. A catch that swallows an error says why in one line. A cancellation or abort is control flow: re-throw it.
- **Extract a function** the moment a block has a name in your head.

## Types

- **Type the boundaries, leave validated data as data.** Type what would otherwise let a wrong program compile: a public function's parameters, a message crossing IPC, a result a caller must not ignore. A value the runtime validates anyway (a path, a key chord) stays a `string`. No wrapper classes for values that are strings.
- **Literal unions over open strings** when a value has a fixed set of meanings: `'system' | 'light' | 'dark'`, not `string`.
- **Discriminated unions for state**, not a bag of optional fields or boolean flags. `switch` on the tag, with `assertNever` in `default` so a new case fails to compile.
- **Named booleans.** `const isExplicit = typeof config === 'string'` makes the `if` read as a sentence.
- **Absence is intentional.** An optional field has a reason, and every call site handles both cases. Take `unknown` and narrow. Never `any`.
- **Name a type only when the name says something** the expansion doesn't. `Table` says what a `ReadonlyMap<string, string>` is for. `type Detach = () => void` says nothing.

## The platform edge

- **Pure logic touches no global.** `process`, `window`, the filesystem and the clock enter as parameters with defaults, so a test hands in fakes.

```ts
export function configPath(
  app: string,
  argv: readonly string[] = process.argv,
  env = process.env,
  home = homedir(),
  exists: (path: string) => boolean = existsSync,
): string | undefined
```

- **Each process keeps to its side.** The renderer imports nothing from Node or Electron. Main imports nothing from Vue. The preload script is the only bridge and holds no logic.
- **One canonical form.** When the same thing arrives from two directions (a config file and a key event, a flag and an environment variable), every producer emits the same representation through shared code. Validate where that form is made, and nowhere after.
- **Degrade, don't throw, on user input.** A bad value in a config file is dropped or defaulted and the app keeps running. Throwing is for programmer errors that should be loud in development.
- **Inject dependencies, don't inherit them.** Depend on an interface passed in as a parameter. No class hierarchies.
- **Close what you open.** A listener, watcher or timer has an owner that removes it, on the failure path too.

## State and Vue

- **Mutable state has one owner.** Other code gets a read-only view or a snapshot. An update happens in one function, not across callbacks.
- **Derive, don't store.** `computed()` over a second `ref` that has to be kept in sync.
- **Set up reactivity once**, at the top of `<script setup>`: `ref`, `computed`, `watch` and composables. Never inside a loop, a condition, a watcher or a render callback.
- **One component with a prop** over two components sharing most of their structure.

## Callbacks

A single-letter parameter is fine for a one-expression callback (`tokens.map((t) => t.trim())`). Anything multi-line gets a real name.

## Tests

- Colocate `*.test.ts` beside the unit it tests.
- Test pure functions with inputs and an expected value. For an edge function, pass a fake for the platform object and assert the pure part was called correctly.
- Fakes are small helpers in the test file, not fixtures or a mocking framework.
- When two producers must agree on a canonical form, test them against each other.

## Comments and doc blocks

- Make the code say it first: a precise name, a small function, a tight type.
- A comment earns its place by explaining what the code cannot: why, a gotcha, or an invariant the reader can't see from here. Never narrate the next line.
- A doc block exists only for behavior the name and signature cannot convey (a contract detail, a failure mode, a side effect, an ordering constraint). At most three lines. No `@param` or `@returns` that restate a type.
- Current behavior only. No history ("used to", "now"), no plans ("later", "for now"), no phase or status tags, no counts or line numbers, no citations of this guide. All of these go stale the moment something moves.

```ts
// Bad: restates the signature
/** Reads the config file and returns its text. */

// Good: one line the signature cannot say
/** A custom path is returned even if missing, so a typo is a read error and not a silent fallback. */
```

## After you write

Run this over the diff before reporting done.

- [ ] Every non-trivial decision is a pure function with a test. The I/O shell is thin.
- [ ] No `else` an early return would remove. No nested `?.`, ternary or `.then()`.
- [ ] No accumulator a `map` or `filter` would replace. No `let` without a reason.
- [ ] Every fixed set of values is a literal union. Every `switch` on a tag is exhaustive.
- [ ] No `any`. Optional values are handled at every call site.
- [ ] Platform globals are parameters with defaults, not read inline.
- [ ] Nothing stored that could be derived.
- [ ] No new logic in a wiring file.
- [ ] Every catch re-throws or says why swallowing is safe. Everything opened is closed.
- [ ] No comment restates the code. Every doc block is three lines or fewer and says something the types cannot.
- [ ] `npm run lint`, `npm run build` and `npm test` pass.

If you have to read it twice to understand it, rewrite it.
