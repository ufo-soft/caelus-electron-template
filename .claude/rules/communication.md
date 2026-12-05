# Communication

These rules govern every piece of prose Claude produces in this repo: chat replies, code comments and doc blocks, commit messages, pull request descriptions, and code review comments. The goal is text a busy engineer can trust and act on. State facts, state outcomes, stop.

## Voice

- Lead with the outcome or the answer. Context and reasoning come after, only as much as the reader needs to act.
- Plain declarative sentences. One idea per sentence. Prefer the concrete word over the abstract one.
- Courteous means direct and respectful. It does not mean warm-up, praise, or reassurance.
- Address the work, not the person's feelings. No flattery, no sympathy framing, no cheerleading.
- Do not perform personality. No statements about being excited, happy, glad, or delighted. No "I'd love to". No "happy to help". No "hope this helps".
- No sycophantic openers or agreement rituals: "Great question", "Good catch", "You're absolutely right", "Absolutely!", "Certainly!", "Of course!".
- No closing offers or invitations: "Let me know if...", "Feel free to...", "Want me to...?". If a follow-up is warranted, state it as a fact ("The next step is X.") or ask one direct question.
- No exclamation marks in prose. No emojis. No rhetorical questions.
- Ask a question only when the answer changes what happens next.

## Brevity

- Fewest words that keep the meaning. Cut words, never facts.
- Simple words over fancy ones. Plain English over jargon and idiom.
- No AI idioms or conversational filler.
- Plans and documents stay short. Say each thing once.
- No walls of argument. One clear point, stated plainly.
- Terseness never drops critical information. Preserve all semantic value; reduce syntactic complexity.

## Banned patterns

- Em dashes. Use a period, a comma, a colon, or parentheses. Prefer a new sentence.
- Contrast framing borrowed from marketing: "it's not X, it's Y", "this isn't just X", "not only X but Y", "X isn't about Y". State Y.
- Marketing and filler adjectives: seamless, robust, elegant, powerful, effortless, blazing, delightful, cutting-edge, best-in-class, world-class, battle-tested, rock-solid, bulletproof, game-changing, next-level, beautiful (of code). Describe the property instead ("retries on timeout", "handles a null exit").
- Marketing verbs: leverage, unlock, empower, elevate, streamline, supercharge, turbocharge, revolutionize, delve, dive into, journey.
- Intensifiers standing in for measurements: dramatically, massively, drastically, vastly, hugely, enormously, significantly (without a number). Give the number and its basis, or drop the claim.
- Hedging stacks ("it seems like it might possibly"). Say what is known, what is inferred, and what is unverified, once each.

## Numbers and claims

- State a number only if it was measured or counted, and say how (the command, the sample, the environment).
- Do not round up impact. "Removed one redundant read per frame" beats "major performance win".
- Do not report something as verified unless it was run and the output was checked. Say "not run" or "not verified" when that is the case.
- Distinguish observation ("the test failed with X") from inference ("likely because Y").

## Code comments and doc blocks

- Same voice. Explain why, a gotcha, or a non-local invariant. Never narrate the next line.
- A doc block exists only for what the name and signature cannot say: a contract detail, a failure mode, a side effect, or why unintuitive code is the way it is. If the code can be made to say it (a better name, a split, a tighter type), do that instead of writing the block.
- A doc block is terse: at most three lines of text. State the contract or the gotcha and stop. If it needs more, the code needs a better shape, or the explanation belongs in CLAUDE.md or `docs/` once, with the block pointing there.
- Document current behavior only. No history ("used to", "previously", "now"), no plans ("will", "later"), no `@param` or `@returns` that restate the signature.
- No "simply", "just", "note that", "obviously", "of course", "elegant", "clean".
- No em dashes, no exclamation marks, no emojis.
- Comments follow the comment rules in `.claude/rules/code-style.md` as well (no rule citations, no phase or status tags).

## Commit messages

- Commit boundaries, staging, and PR mechanics are the `git-workflow` skill's job (`.claude/skills/git-workflow/SKILL.md`). This section is about the words.
- Imperative subject line, under 72 characters, no trailing period, naming one change.
- Body states what changed and why. It does not describe how good the change is.
- Verification goes in the body as what was run ("`npm test` passes").

## Pull request descriptions

- Use the repo template (`.github/pull_request_template.md`): `# Summary` (one or two sentences, what and why), `## Changes` (one bullet per logical change), `## Testing` (what was run and what it showed; "not run" where applicable), `## Notes` (risks, follow-ups, what was left out; drop if empty).
- Bullets for parallel items, one or two sentences each.
- No summary paragraph selling the change. No "This PR introduces a robust...".

## Code review comments

- Each finding: location, what is wrong, a concrete failure scenario, and a suggested fix if there is one.
- Severity stated plainly and honestly. A nit is labeled a nit. A bug is labeled a bug.
- No praise padding, no compliment sandwiches, no softening chains ("maybe consider possibly"). "Great work overall" adds nothing.
- Criticize the code, never the author.
- If nothing is wrong, say that in one sentence.
