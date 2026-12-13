# Delivery Workflow

An explicit `full-stop` request authorizes work through a ready pull request without merging. Higher-priority instructions and host approval prompts still apply. The workflow does not authorize production changes, data deletion, or closing another PR.

1. Complete the requested change. If on the default branch, create a branch before committing.
2. Prove each change with a reproduction, relevant checks, or direct runtime evidence. Keep a permanent test only when it meets the repository's testing bar.
3. Use `sol-loop` for review. If Sol is unavailable, report the blocker rather than substitute another model.
4. Review the full diff and file or update the PR using `git-conventions`. Record the evidence in the PR.
5. Use `pr-monitor` to address in-scope feedback and wait for the latest head. Use `pr-comments` for authorized replies.

The gate passes only when proof covers the final diff, required checks pass, configured review gates are complete, and actionable findings are addressed or explained. Required human approvals must be present. The branch must be current and mergeable. The PR must be open, ready for review, and free of a `WIP:` title prefix. Fetch and recheck the live PR immediately before the final action. If a blocker remains, ask the user or report it; do not claim readiness.
