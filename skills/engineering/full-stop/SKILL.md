---
name: full-stop
description: Trigger this if the user says 'full stop', even as a closing "Full stop." that reads like emphasis.
---

# Full Stop

Use the [delivery workflow](references/delivery.md). Complete its verification, review, PR, and monitoring steps. Stop before merging.

This workflow uses `sol-loop`, `pr-monitor`, `pr-comments`, and `git-conventions`. Install these dependencies before use.

## Merge guardrails

Do not enable auto-merge, enter a merge queue, or push to the default branch. Before work begins and before each push, check for auto-merge and merge queue enrollment. If either can merge the PR before handoff, stop and ask before you change it.

## WIP on pushback

If the PR is open and the user pushes back in any way, mark the PR as WIP immediately. Do this before you investigate, edit code, or reply. Pushback includes a disagreement, a change request, a flagged issue, or a question on the diff.

1. If the PR is already merged or closed, stop and report that status immediately.
2. If the PR is not a draft, convert it to a draft with `gh pr ready --undo` or the PR draft action.
3. If the title lacks a `WIP:` prefix, add `WIP:` to the start of the title.
4. Check that auto-merge is off and that the PR is not in a merge queue. If either can merge the PR, stop and ask before you change it.
5. If you cannot convert the PR to a draft, still add the `WIP:` prefix. Then warn the user that the PR remains mergeable.

When you mark the PR as WIP or ready again, report the change. While you discuss or iterate, keep the PR in draft with the `WIP:` prefix. When you resolve the pushback and push the new commits, remove the `WIP:` prefix. Then mark the PR ready with `gh pr ready` or the PR ready action. Wait for CI and review bots on the new head before handoff. If an open question or pushback remains at handoff, leave the PR in draft with the `WIP:` prefix.

## Handoff

Before handoff, check the live head, base, checks, reviews, merge state, draft state, and auto-merge status. Report the PR link, head, evidence, and remaining blockers. State whether the PR is open, unmerged, and in draft or `WIP:` state.
