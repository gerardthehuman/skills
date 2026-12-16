---
name: pr-monitor
description: Monitor or babysit a pull request through reviews and CI. Use when asked to watch a PR, address review feedback, or wait for a requested PR condition.
---

# PR Monitor

## Start

1. Identify the PR, base branch, head SHA, and requested end condition.
2. Read existing checks, reviews, unresolved threads, and open questions before waiting.
3. Read [the watcher instructions](references/watch.md). Use one watcher per PR.
4. Identify required checks and any review-bot gates from repository rules. Do not assume Copilot or Aikido gates a PR.

Use `ready` when the user asks to babysit without another end condition:

- `green`: Required checks pass on the current head. If none are required, all CI checks must pass.
- `ready`: `green`, all configured review-bot gates are complete on the head, and no review threads remain unresolved. The merge state must be clean.
- `any-change`: Stop at the first new event.

Read the branch rules and protection for required checks. A missing required check is pending. Use GraphQL to inspect thread resolution. A watcher event is news, not a merge decision. Check the requested condition against live PR state on each wake.

## Handle Feedback

1. Read the current diff, checks, full review bodies, and thread replies, including collapsed findings.
2. If the head changed, inspect the new commits and check results. Match the checkout to the PR before editing. Preserve unrelated work.
3. Check each finding against the current code and scope. Address valid, in-scope findings with the smallest complete fix.
4. Prove each fix before pushing. Commit a permanent test only if it meets the repository's testing bar.
5. If a check fails, inspect its logs. Fix failures caused by the PR. Retry an infrastructure flake once, then report it.
6. Answer questions and explain rejected findings with evidence. Cite the testing bar when declining a test request.
7. If a product decision is needed, ask the user or the reviewer as appropriate. Leave the thread open.

Use `pr-comments` for comments and replies. Act only within the user's authorization for edits, pushes, and replies. Resolve a thread only after its issue is settled and the reply was posted. If a human reviewer's findings required a push, request a new review once per reviewer and head. Treat repeated feedback as handled unless new evidence changes it.

Keep the PR within the requested scope. Prefer deletion or narrowing over extra guards, compatibility work, or low-value tests. If review fixes grow the PR beyond that scope, stop and ask the user. Do not discard unresolved feedback merely because it predates the latest push.

## Base and Merge

If new base commits touch the PR's files, update the branch when authorized. Check for a behind or conflicted branch before reporting readiness. If another PR makes this one obsolete, report it and ask before closing unless closure was authorized.

Merge only when requested. Before merging, fetch and check the PR again. If the branch is behind, conflicted, or overlapping base commits landed after the last green run, update it and wait for green again. Respect required approvals and branch protection.

## Stop

Resume the watch after handling events. Stop at the requested condition, closure, or a blocker. If an event needs no action, stay quiet. Before handoff or a question, stop the watch. Report the head, checks, and remaining feedback.
