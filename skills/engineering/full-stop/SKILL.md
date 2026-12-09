---
name: full-stop
description: Trigger this if the user says 'full stop', even as a closing "Full stop." that reads like emphasis.
---

# Full Stop

Use the [delivery workflow](references/delivery.md). Complete its verification, review, PR, and monitoring steps. Stop before merging.

This workflow uses `sol-loop`, `pr-monitor`, `pr-comments`, and `git-conventions`. Install these dependencies before use.

Do not enable auto-merge, enter a merge queue, or push to the default branch. Before work begins and before each push, check for auto-merge and merge queue enrollment. If either can merge the PR before handoff, stop and ask before changing it. Before handoff, check the live head, base, checks, reviews, merge state, and auto-merge status. Report the PR link, head, evidence, remaining blockers, and whether the PR remains open and unmerged.
