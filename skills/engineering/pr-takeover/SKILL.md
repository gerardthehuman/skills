---
name: pr-takeover
description: Take over another person's PR, branch, or agent thread. Use when asked to continue inherited work while preserving its intent and contributor credit.
---

# PR Takeover

1. Read the original PR, branch, or thread, including later corrections and feedback. Identify its goal, head, author, and any uncommitted work.
2. Decide whether to continue in place, stack, or open a replacement. Honor the user's choice. If the choice affects ownership or existing work, ask before changing it.
3. Preserve original commits, authors, and co-author trailers. Credit contributors with verified identities in any replacement PR. Link the original PR.
4. Use `pr-modernize` when the inherited work needs an update against its base. Rework only what the original goal needs.
5. Independently reproduce the original problem and verify the final behavior where possible. Report what remains unverified.
6. If the user requested a PR, use `git-conventions` for its title and body. Use `pr-comments` for authorized replies. Use `pr-monitor` when the user requests monitoring.

Do not merge or close the original PR without authorization. Report inherited work, changes, proof, credit, and remaining decisions.
