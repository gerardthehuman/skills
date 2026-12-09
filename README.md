# Humanforce Skills

[![skills.sh](https://skills.sh/b/gerardthehuman/skills)](https://skills.sh/gerardthehuman/skills)

A collection of agent skills for development workflows of Humanforce projects.

## Installing a Skill

Install any skill from this repository using the [skills.sh](https://skills.sh/):

<!-- INSTALL:START -->

```bash
npx skills add gerardthehuman/skills
pnpm dlx skills add gerardthehuman/skills
bun x skills add gerardthehuman/skills
```

<!-- INSTALL:END -->

Or, clone the repository and link a skill from your local copy:

```bash
npx skills add .
pnpm dlx skills add .
bun x skills add .
```

## Available Skills

<!-- SKILLS:START -->

### [Automation Team](skills/automation-team/README.md)

Skills for the Humanforce Automation Team

#### [Automation Board](skills/automation-team/automation-board/SKILL.md)

Rules for the Automation Jira board (AUT). Use when filing, triaging, moving, labelling, or closing an AUT ticket, assigning its Impact, aligning ticket status with deploys, or sweeping the board.

#### [Git Conventions](skills/automation-team/git-conventions/SKILL.md)

Rules for Git operations: writing commits, naming branches, and writing pull requests.

#### [Worklogs](skills/automation-team/worklogs/SKILL.md)

Worklog conventions for the Automation Team. Use when starting significant work, recording decisions or findings, resuming work from a worklog, consolidating finished work, or preparing a pull request.

### [Engineering](skills/engineering/README.md)

Skills for common developer workflows.

#### [Council](skills/engineering/council/SKILL.md)

Convene independent reviewers from multiple model providers when the user explicitly asks for a council.

#### [Feature Demo](skills/engineering/feature-demo/SKILL.md)

Record and polish a human-like feature or fix demo, standalone or as pull request evidence. Use when asked for a feature walkthrough, screen recording, or before-and-after video of a user-facing change.

#### [Full Stop](skills/engineering/full-stop/SKILL.md)

Trigger this if the user says 'full stop', even as a closing "Full stop." that reads like emphasis.

#### [PR Apply Changes](skills/engineering/pr-apply-changes/SKILL.md)

Apply changes from the current conversation, an implementation plan, review feedback, issue reports, or PR follow-up work, then integrate them into the right commits. Use when the user asks to apply requested changes, implement an agreed plan, fix issues found in review, address issue feedback, or fold follow-up fixes into a branch or PR.

#### [PR Comments](skills/engineering/pr-comments/SKILL.md)

Write or publish GitHub pull request comments, review replies, and review findings with agent attribution. Use when posting, replying, resolving feedback, or submitting inline review suggestions.

#### [PR Modernize](skills/engineering/pr-modernize/SKILL.md)

Modernize or rebase an existing pull request. Use when asked to update an old PR against its base and assess whether its original goal and implementation still fit.

#### [PR Monitor](skills/engineering/pr-monitor/SKILL.md)

Monitor or babysit a pull request through reviews and CI. Use when asked to watch a PR, address review feedback, or wait for a requested PR condition.

#### [PR Review](skills/engineering/pr-review/SKILL.md)

Review pull requests, branches, commits, or working-tree diffs through parallel lenses: correctness-and-security, code-quality, tests, comments, errors, and types. Use whenever the user asks for a PR review, code review, merge-readiness check, aggressive/deep/thermos review, test-gap analysis, silent-failure review, comment or doc review, type-design feedback, or code-quality feedback on changed code.

#### [PR Takeover](skills/engineering/pr-takeover/SKILL.md)

Take over another person's PR, branch, or agent thread. Use when asked to continue inherited work while preserving its intent and contributor credit.

### [Tools](skills/tools/README.md)

Skills for interacting with and using specific apps, command line tools, and other utilities.

#### [r3](skills/tools/r3/SKILL.md)

Publish agent output to r3 for review, then handle the human's feedback in batches.
<!-- SKILLS:END -->

## Contributing

Read [the contribution guidelines](CONTRIBUTING.md).

See [upstream sources](UPSTREAM.md) for adapted skills and their origins.
