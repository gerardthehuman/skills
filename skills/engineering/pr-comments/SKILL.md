---
name: pr-comments
description: Write or publish GitHub pull request comments, review replies, and review findings with agent attribution. Use when posting, replying, resolving feedback, or submitting inline review suggestions.
---

# PR Comments

Use this skill for authorized PR comments and reviews. For a single reply, apply Attribution and Writing Rules, then post in the original thread. To publish review findings or suggested changes, use [the review workflow](references/suggest-changes.md).

## Attribution

Prefix each agent-authored comment with this GitHub note:

```md
> [!NOTE]
> 🤖 **<model> responding on behalf of <user>**

Actual comment starts here.
```

Use the human-readable model name reported by the harness or model catalog. Use the user's name or GitHub login. If the model identity is unavailable, use the harness name without guessing. Do not add attribution to text the user asked to post verbatim. Do not use this format in PR descriptions or commit messages.

Apply the note to each top-level comment, review body, inline review comment, and thread reply. Place the actual text outside the note.

Check the full comment for secrets and private details before posting. Preview the Markdown, then make sure GitHub returned the comment or review URL. Resolve a thread only after the reply succeeds.

## Writing Rules

Write for the person who will act on the feedback. Use plain language, short paragraphs, and Markdown links or inline code where useful.

- be concise
- say what needs to change
- prefer direct, actionable wording
