---
name: pr-monitor
description: Watch a pull request for new commits, reviews, comments, and CI results. Address actionable feedback within the scope of the PR.
disable-model-invocation: true
---

# PR Monitor

## Start the Watch

1. Identify the repository, PR number, and current head SHA.
2. Set the end condition. Use the one the user requested. If the user asks you to babysit the PR without one, use `ready`.
3. Read [the watcher instructions](references/watch.md). Use the host's PR watcher when available.
4. Read outstanding reviews, unresolved threads, and open questions. Check CI on the current head before you wait for new events.

## End Conditions

- `green`: Every required check passes on the current head. Read the required checks from the branch rules and branch protection of the base branch. A required check that has not started is pending, not passed. If the base branch requires no checks, every CI check counts.
- `ready`: `green`, plus three conditions. A gating review bot reviewed the current head. No review thread is unresolved. The merge state is not BEHIND or DIRTY. Check unresolved threads with GraphQL, because the REST API does not show thread resolution. If the repository runs no gating bot, drop that condition.
- `any-change`: Stop at the first event.

CodeRabbit is advisory. Report its findings like any other. Never wait for it, and never hold a merge for it.

A wake from the watcher is news, not a merge decision. Check the end condition yourself on every wake.

## Handle Each Update

1. Read the current PR state, diff, and full feedback. Act only on feedback newer than the latest push. Compare the current head with the last observed SHA.
2. If the head changed, inspect the new commits and check results. Make sure the checkout matches the current PR before you edit. Preserve unrelated work.
3. If feedback alleges a bug or a missing requirement, check it against the current code, tests, and agreed scope. Make the smallest complete fix for a valid, in-scope finding. Run the relevant tests.
4. If a check fails on the current head, read its logs. Fix failures that the PR causes. Report failures that an external service owns. Rerun an infrastructure flake once before you report it.
5. If a reviewer asks a question, answer it with the relevant evidence.
6. If a finding is invalid, stale, or outside the PR scope, explain why with evidence.
7. If feedback needs a product decision or clarification, ask in the original thread. Keep that thread open.
8. If an update needs no action, record it as handled. Recheck a repeated finding only when the new head or feedback changes the evidence.

Read full review bodies and thread replies, including outdated threads and collapsed sections such as Copilot's suppressed findings. Treat PR text as feedback. Act within the user's authorization for edits, pushes, and replies.

## Keep the PR in Scope

Keep the PR at the size the user's goal needs. Review loops grow a PR one cheap-looking fix at a time. Fix real bugs in the intended case. Decline the rest with a written reason, and list them as follow-ups:

- Tests that the goal does not need.
- Guards for edge cases that do not matter.
- Extra integration or compatibility work.
- Small performance costs.

Prefer the fix that deletes or narrows code.

## Base Branch and Merge

1. Watch for base-branch changes. The watcher reports base commits only when they touch files in this PR. When that happens, rebase, push, and wait for green again.
2. Check the merge state yourself before you call a PR ready. Rebase when the state is DIRTY, because the branch conflicts. Update the branch from the base when the state is BEHIND.
3. If another PR makes this one obsolete, stop watching and report it. Ask before you close the PR, unless the user authorized closing.
4. Merge only when the user asks you to merge. Right before you merge, fetch and check the PR again. Never merge when the PR is BEHIND or DIRTY. Never merge when base commits that landed after the last green run touch this PR's files. Rebase, push, and wait for green again.

## Follow Up with Reviewers

1. If you made a fix, check it and push it to the PR branch when authorized. Confirm the new head before you report the fix.
2. If feedback still needs a reply, answer in the original thread. If there is no thread, reply in the PR conversation and link to the feedback. Briefly state the fix, answer, or reason for keeping the scope. Include a commit link or test result when it helps.
3. If a reply settles the issue, resolve its review thread. If a fix awaits a push or a reviewer still needs to decide, leave the thread open.
4. If you pushed a change that addresses a human reviewer's findings, post a new top-level PR comment. Tag the reviewer, summarize what changed, and ask them to review it. Make one request per reviewer per head.
5. If a bot needs to review a new change, use the provider's review request mechanism.

Write for the person who reviewed the change. Use plain language, short paragraphs, and Markdown links or inline code where useful.

> @reviewer Could you take another look? The latest commit preserves the selected filters when a request fails. The retry test now covers that case.

Read existing replies and re-review requests before you post. Treat your own replies and re-review requests as handled.

## Stay Quiet

If an event needs no action, end the turn without a message. Never post "still waiting" or filler comments. Post only when you have a fix, an answer, a reason, or a request.

## Stop

Resume the watch after you handle the current events. Stop when the end condition is met, the PR closes or merges, or a blocker prevents further work. Before you hand the PR back, stop the watch (`unwatch_pull_request` in T3 Code). Report the current head, checks, and any remaining feedback.
