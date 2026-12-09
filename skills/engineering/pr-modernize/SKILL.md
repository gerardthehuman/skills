---
name: pr-modernize
description: Modernize or rebase an existing pull request. Use when asked to update an old PR against its base and assess whether its original goal and implementation still fit.
---

# PR Modernize

Modernize the idea, not just the branch. A clean rebase does not prove that the PR still fits.

1. Identify the PR, author, base, head, checks, and reviews. Read the full diff, linked issues, and feedback. State its original goal.
2. Fetch the remote base and PR head. Record the head SHA and merge base. Preserve unrelated work and use a disposable worktree when necessary.
3. Inspect base-branch changes since divergence. Look for replaced behavior, changed APIs or invariants, moved code, and overlapping PRs.
4. Choose a disposition before pushing:
   - **Modernize:** The goal and implementation still fit. Rebase and verify them.
   - **Rework:** The goal still matters but the implementation no longer fits. Explain the smallest rewrite and stop unless the user requested it.
   - **Close recommendation:** The work is obsolete or not worth its cost. Cite evidence and stop. Ask before closing.
5. For a rebase, resolve conflicts against the current intent and base invariants. Compare commit series with `git range-diff` and inspect the final diff. Run focused checks.
6. If updating the branch is authorized, push with `--force-with-lease` tied to the recorded remote head. If the lease fails, fetch and reassess.

Do not merge or change the base branch without authorization. Use `pr-comments` for authorized comments. Report the disposition, base changes, verification, push status, and remaining work.
