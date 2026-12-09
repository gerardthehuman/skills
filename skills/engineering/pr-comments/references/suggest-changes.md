# Publish Review Findings

Use this workflow when the findings are ready and the user authorizes a review on an existing pull request. Apply the attribution and writing rules in the main skill.

## Workflow

1. Check the repository, PR number, review findings, and intended review state.
2. Separate findings into:
   - `inline`: tied to a specific file, line, or line range
   - `review body`: important, but not targetable to a specific diff location
3. Start a pull request review in `PENDING` state when the platform or API supports it.
4. Add inline review comments to that pending review.
5. Submit the review with the appropriate state and a concise review body.

If the platform only supports a single-step review submission, include the inline comments and review body in that submission.

## GitHub Terms

A **pull request review** groups **pull request review comments** with a review `event` and an optional review `body`.

- Use `REQUEST_CHANGES` for issues that must be fixed before merge.
- Use `COMMENT` for advisory or non-blocking feedback.
- Use `APPROVE` only when no unresolved issues need the author's attention.

A **pull request review comment** is an inline diff comment. An **issue comment** appears on the PR timeline. Use review comments for inline review feedback, not issue comments.

## Inline Comments

Use a review comment when a finding can attach to a file, changed line, changed line range, or file-level diff context. Keep one finding per comment when practical. Keep related multi-line issues in one thread when they share one fix.

For GitHub REST review creation, draft review comments belong in the review's `comments` array. The fields include `path`, `body`, and either diff `position` or line-based fields such as `line`, `side`, and optionally `start_line` and `start_side`. Prefer line-based targeting when supported. Use diff `position` only when necessary.

If a fix is trivial and safe to propose, put the replacement code in a fenced `suggestion` block. Use brief prose to explain why the change is needed. Examples include typos, small condition changes, obvious naming corrections, missing imports or modifiers, and short localized edits.

## Review Body

Use the review body only for findings that cannot be targeted inline, such as:

- Cross-file architectural issues.
- Missing tests that span multiple files without a single anchor point.
- Branch-wide rollout, migration, or compatibility concerns.
- Absent files or missing validation paths.

Do not repeat inline comments in the review body. Omit a generic summary header, praise, or recap when the user asked for suggested changes.

Example:

```text
Please address the remaining issues before merge:
- Add coverage for the retry path when the second request fails.
- Clarify the migration behavior for clients still sending the old enum values.
```
