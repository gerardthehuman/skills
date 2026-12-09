# Watch a Pull Request

## Host Watcher

Use the host's PR watcher when available. In T3 Code, handle existing feedback, call `watch_pull_request`, and end the turn. Only the owning thread watches. On each wake, read the live PR and check the end condition. Before handoff or a question, call `unwatch_pull_request`.

## Fallback Watcher

Without a host watcher, run the bundled `scripts/pr-wait` with Python 3 and authenticated `gh`:

```sh
python3 "$skill_dir/scripts/pr-wait" "$pr" --repo "$owner_repo" --until ready
```

Set `skill_dir` to this skill's directory. Choose `ready`, `green`, or `any-change`. If repository rules require a bot review, add `--review-bot NAME` for each required bot. Use a substring of its GitHub login or check name. Do not add a bot based only on its presence. Copilot and Aikido are not automatically gates.

The script saves event state under `~/.local/state/pr-wait/` and locks each PR against duplicate watchers. State older than six hours starts a new baseline. Read the PR before starting because the first baseline does not report existing events. Restart the watcher after handling an exit or push. Exit 0 means the selected condition was met or the PR merged. Exit 1 requires action. Exit 2 indicates invalid input or an existing watcher.

The script reports signals, not a complete review or merge decision. Its GraphQL query reads bounded recent comments and threads. Read all relevant feedback separately, including older and paginated threads. Check the final head, checks, rules, approvals, and merge state yourself. If no checks appear, the script waits rather than declare an unverified head green.

## Rate Limits

Run one watcher per PR. When GraphQL is exhausted, REST has a separate limit. Use `gh api repos/OWNER/REPO/pulls/NUMBER` for PR state and `gh api repos/OWNER/REPO/commits/SHA/check-runs` for checks. If rate limits prevent monitoring, report the blocker. Do not retry in a tight loop.
