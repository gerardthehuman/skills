---
name: council
description: Convene independent reviewers from multiple model providers when the user explicitly asks for a council.
---

# Council

1. Address known issues and run relevant checks before review. Skip fixes to code the user plans to replace.
2. Select one strong model from each of three providers, or use the members the user names. If a member is unavailable, stop and report the limitation instead of substituting.
3. Give each reviewer the same goal, scope, evidence, and relevant instructions. Make review tasks read-only. Run them in parallel when the host supports it.
4. Check each finding against the code as it arrives. Do not edit the reviewed checkout while a reviewer still uses it.
5. Report actionable findings, disagreements, and the next step. For code review, request scores out of ten and report missing scores as `no score`.

If the user specifies `council N`, treat `N/10` as the target score. Use at most three review rounds unless the user requests more. Start a new round only after material fixes. Do not add low-value tests or broaden scope to chase scores. If review fixes grow the PR beyond scope, stop and ask the user.

Add council results to a PR only when requested. Use `pr-review` for review lenses rather than provider diversity.
