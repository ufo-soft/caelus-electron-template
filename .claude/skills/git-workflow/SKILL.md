---
name: git-workflow
description: Commit and pull request discipline for this repo. Use BEFORE staging, committing, pushing, or opening a PR (git add, git commit, git push, gh pr create). Covers atomic one-issue commits, rewindable history, identifiable messages, staging only your own changes, and basing PRs on main.
---

# Git workflow

Goal: a history where every commit is one change, can be reverted alone, and says what it is. A PR reviewer should be able to read the commit list as the story of the change.

## Before staging

1. **Run `git status --short` and read it.** Files you did not touch this session are someone else's work in progress. Never stage them. If the tree mixes your change with unrelated edits, stage explicit paths, or build the commit in a separate worktree from the target base.
2. **Decide the commit boundaries first.** One commit per issue: a behavior change, a refactor, a formatting pass, a test addition, a doc update are each their own commit unless one is meaningless without the other. A reviewer should never have to ask "why is this file in this commit".
3. **Separate mechanical churn.** Formatting, renames, and moves go in their own commit so the behavior diff stays readable and revertable on its own.

## Staging

- Stage explicit paths: `git add path/a.ts path/b.test.ts`. For a partial file, `git add -p`.
- Never `git add -A`, `git add .`, or `git commit -a`. They stage whatever is lying around.
- Before committing, run `git diff --cached --stat` and confirm every listed file belongs to this one change.

## Commit message

- Subject: imperative, names the one change, 72 characters or fewer, no trailing period. "Add a pull request template", not "Added template and fixed rules".
- A subject that needs "and", a comma list, or "also" is describing two commits. Split, or if it is truly one change, name the change rather than its parts.
- No vague subjects: "fix", "update", "wip", "misc", "cleanup", "tweaks", "various changes".
- Body: what changed and why, in plain sentences. Include what was run to verify ("`npm test` passes"), and "not run" where that is the case. Reference the issue or ticket if one exists.
- End with the Co-Authored-By trailer the harness specifies.
- Prose follows `.claude/rules/communication.md`: no em dashes, no marketing language, no adjectives about the quality of the change.

## Rewindable history

- Every commit should build and pass the tests on its own, so `git revert <sha>` of any single commit leaves a working tree.
- Do not rewrite shared history. No `--amend` or rebase on a commit that is already pushed unless the user asked. New commit over amend.
- Force pushes only to your own branch, only with `--force-with-lease`, never to main.
- Never `--no-verify`. If a hook fails, fix the cause.

## Pull requests

- Base against `main` unless the user said otherwise. Always pass `--base` explicitly so the choice is visible. Ask before opening a PR against any other base.
- One PR per concern. If a branch has grown a second concern, split it.
- Body follows `.github/pull_request_template.md`: `# Summary`, `## Changes`, `## Testing`, `## Notes`. Never `--fill`; commit subjects are not a PR description.
- Testing states what was run and what it showed. "Not run" is an acceptable entry; an unverified claim is not.
- Push with `git push -u origin <branch>` before creating the PR. Do not commit or push unless the user asked.

## Checklist before `git commit` or `gh pr create`

- [ ] `git status` read; nothing staged that I did not change this session.
- [ ] The staged diff is one change; `git diff --cached --stat` confirms it.
- [ ] Subject is imperative, 72 chars or fewer, no period, names one change.
- [ ] Body says what, why, and what was run.
- [ ] Each commit would build and pass tests alone.
- [ ] PR has an explicit `--base` (main unless told otherwise) and follows the template.
