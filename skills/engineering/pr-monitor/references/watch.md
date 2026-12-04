# Watch a Pull Request

Use a watcher that reports PR updates to the same conversation. Watch for head changes, submitted reviews, inline replies, conversation comments, base-branch changes, merge-state changes, and check results.

## Host Watcher

If the host provides a PR subscription, use it. On each wake, read the PR again and compare its head SHA with the last observed SHA. Use review and comment IDs to distinguish new feedback from items you already handled.

In T3 Code, handle existing feedback before you call `watch_pull_request`. End the turn after you subscribe. The watch stays active across wakes. Call `unwatch_pull_request` when you hand the PR back. T3 wakes on new feedback, failed checks, passed required checks, conflicts, and closure. If a push produces no wake, detect the head change on the next wake.

The host watcher does not decide the end condition. Check it yourself on each wake.

## GitHub Event Stream

If the host has no watcher and you only need review, head, CI, and state changes, use `gh event listen`. This command requires a supported version of `gh` and a PR on `github.com`.

```sh
gh event listen --resource "$pr_url" --follow \
  --event com.github.pull_request.review.submitted.v1 \
  --event com.github.pull_request.head.changed.v1 \
  --event com.github.pull_request.check_suite.status.changed.v1 \
  --event com.github.pull_request.state.changed.v1
```

Read the PR each time the stream attaches. Events that occur before attachment can be missing from the stream. When a check suite completes, read the current head's check results and inspect any failures.

## GitHub Snapshot Watcher

If you need standalone comments and the available event streams omit them, use the bundled script. Use it also when no event stream is available. The script compares GitHub snapshots by head SHA, base SHA, merge state, submitted review ID, comment ID, and check results. Run it with Node.js 18.3 or later and an authenticated `gh` that supports `--paginate --slurp`.

Set `$skill_dir` to the directory that contains this skill's `SKILL.md`. Set `$baseline` and `$next` to separate file paths in a temporary directory.

Save a baseline before you handle existing feedback:

```sh
node "$skill_dir/scripts/watch-pr.mjs" --repo OWNER/REPO --pr NUMBER > "$baseline"
```

Wait for changes from that baseline:

```sh
node "$skill_dir/scripts/watch-pr.mjs" --repo OWNER/REPO --pr NUMBER \
  --since "$baseline" --timeout-seconds 1800 > "$next"
```

Keep the baseline until you handle all events in the result. Then use the result file as the next baseline. If the script fails or the run stops early, resume from the last baseline you handled.

The script returns `baseline`, `changed`, `timeout`, or `closed` for a successful read. If it returns `timeout`, continue from the baseline while the requested watch remains active. Use `--timeout-seconds 0` with `--since` for a single comparison.

### Filtering

The script leaves out noise so that each wake carries news:

- Comments and reviews by you or by the PR author.
- Comments by CI and deploy bots, such as github-actions, Vercel, Netlify, Railway, and Cloudflare. Checks already report their results.
- Checks that are still moving. A `checks_changed` event waits until two polls return the same check results.
- Base-branch commits that do not touch files in this PR.

Transient GitHub errors, such as HTTP 5xx, HTTP 429, and network failures, are retried. The script stops after ten failed polls in a row.

### Events

Each `changed` result lists events by `kind`:

| Kind                         | Meaning                                           | Next step                                 |
| ---------------------------- | ------------------------------------------------- | ----------------------------------------- |
| `head_changed`               | New head commit                                   | Inspect the new commits and their checks. |
| `checks_changed`             | Check results moved on the head                   | Inspect failures and read their logs.     |
| `base_moved`                 | Base commits touch files in this PR, with `files` | Rebase, push, and wait for green again.   |
| `merge_state_changed`        | Merge state is BEHIND or DIRTY                    | Update or rebase the branch.              |
| `pr_state_changed`           | Draft or state changed                            | Check the end condition.                  |
| `review_submitted`           | New review                                        | Read the full review and its threads.     |
| `review_comment_added`       | New inline comment or reply                       | Read the thread.                          |
| `conversation_comment_added` | New PR comment                                    | Read the comment.                         |

## Rate Limits

The snapshot uses only REST endpoints. It does not use the GraphQL budget that `gh pr create` and `gh pr view` need. Each poll makes about seven REST requests. At the default 30-second interval, that is about 840 requests per hour.

Run one watcher per PR. Every watcher on an account shares one limit. Check the limit with `gh api rate_limit --jq .resources.core` before you start a long watch. If `remaining` is near 0, wait for `reset` before you watch again.
