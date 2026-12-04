#!/usr/bin/env node
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs, promisify } from "node:util";

const exec = promisify(execFile);

const FEEDBACK_ENDPOINTS = {
  review_submitted: "pulls/{pr}/reviews",
  review_comment_added: "pulls/{pr}/comments",
  conversation_comment_added: "issues/{pr}/comments",
};
const STATUS_BOTS = ["github-actions", "vercel", "netlify", "railway", "cloudflare"];
const MERGE_BLOCKERS = ["behind", "dirty"];
const TRANSIENT =
  /HTTP (5\d\d|429)|rate limit|timed? ?out|connection (reset|refused)|EOF|temporar|could not resolve host|TLS handshake/i;
const MAX_ATTEMPTS = 4;
const MAX_FAILED_POLLS = 10;

function positiveInteger(value, flag, min = 1) {
  const number = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < min) {
    throw new Error(`--${flag} must be an integer of at least ${min}`);
  }
  return number;
}

function parseOptions() {
  const { values } = parseArgs({
    options: {
      repo: { type: "string" },
      pr: { type: "string" },
      since: { type: "string" },
      "timeout-seconds": { type: "string", default: "1800" },
      "interval-seconds": { type: "string", default: "30" },
      help: { type: "boolean", short: "h" },
    },
  });

  if (values.help) {
    console.log(`Usage: watch-pr.mjs --repo [HOST/]OWNER/REPO --pr NUMBER [options]

Without --since, return a baseline snapshot. With --since, wait for changes.

  --since FILE                Previous successful JSON output for this PR.
  --timeout-seconds NUMBER    Wait limit (default 1800). Use 0 for one comparison.
  --interval-seconds NUMBER   Poll interval (default 30).
`);
    return null;
  }

  const parts = values.repo?.split("/") ?? [];
  const hostname = (parts.length === 3 ? parts.shift() : "github.com").toLowerCase();
  if (
    parts.length !== 2 ||
    [hostname, ...parts].some((part) => !/^[\w.-]+$/.test(part) || /^\.+$/.test(part))
  ) {
    throw new Error("--repo must be [HOST/]OWNER/REPO");
  }

  return {
    hostname,
    repository: parts.join("/"),
    pr: positiveInteger(values.pr, "pr"),
    since: values.since,
    timeoutMs: positiveInteger(values["timeout-seconds"], "timeout-seconds", 0) * 1000,
    intervalMs: positiveInteger(values["interval-seconds"], "interval-seconds") * 1000,
  };
}

function errorMessage(error) {
  return error.stderr?.trim() || error.message;
}

function isTransient(error) {
  return error.killed || TRANSIENT.test(`${error.stderr ?? ""}\n${error.message}`);
}

async function ghJson(args) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const { stdout } = await exec("gh", args, {
        encoding: "utf8",
        env: { ...process.env, GH_PROMPT_DISABLED: "1" },
        maxBuffer: 32 * 1024 * 1024,
        timeout: 30_000,
      });
      return JSON.parse(stdout);
    } catch (error) {
      if (attempt === MAX_ATTEMPTS || !isTransient(error)) throw error;
      await sleep(2_000 * 2 ** (attempt - 1));
    }
  }
}

function api(options, path, { paginate = false } = {}) {
  const args = ["api", "--hostname", options.hostname];
  if (paginate) args.push("--paginate", "--slurp");
  return ghJson([...args, path]);
}

function branchPath(branch) {
  return branch.split("/").map(encodeURIComponent).join("/");
}

function isIgnored(login, skip) {
  const name = (login ?? "").toLowerCase();
  return skip.has(name) || STATUS_BOTS.some((bot) => name.includes(bot));
}

async function fetchFeedback(options, author) {
  const { repository, pr } = options;
  const skip = new Set([options.viewer, author].map((login) => login.toLowerCase()));
  const entries = await Promise.all(
    Object.entries(FEEDBACK_ENDPOINTS).map(async ([kind, route]) => {
      const pages = await api(
        options,
        `repos/${repository}/${route.replace("{pr}", pr)}?per_page=100`,
        {
          paginate: true,
        },
      );
      const items = pages
        .flat()
        .filter(
          (item) =>
            (kind !== "review_submitted" || item.submitted_at) &&
            !isIgnored(item.user?.login, skip),
        );
      return [kind, new Map(items.map((item) => [String(item.id), item]))];
    }),
  );
  return Object.fromEntries(entries);
}

function checkRows(runs, statuses) {
  const rows = [
    ...runs
      .flatMap((page) => page.check_runs)
      .map((run) => ({
        name: run.name,
        state: run.status === "completed" ? run.conclusion : run.status,
        link: run.html_url,
      })),
    ...statuses
      .flatMap((page) => page.statuses)
      .map((status) => ({
        name: status.context,
        state: status.state,
        link: status.target_url,
      })),
  ];
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

async function snapshot(options) {
  const { hostname, repository, pr } = options;
  const pull = await api(options, `repos/${repository}/pulls/${pr}`);
  const sha = pull.head.sha;
  const [runs, statuses, ref, feedback] = await Promise.all([
    api(options, `repos/${repository}/commits/${sha}/check-runs?per_page=100`, { paginate: true }),
    api(options, `repos/${repository}/commits/${sha}/status?per_page=100`, { paginate: true }),
    api(options, `repos/${repository}/git/ref/heads/${branchPath(pull.base.ref)}`),
    fetchFeedback(options, pull.user.login),
  ]);

  const checks = checkRows(runs, statuses);
  const checkDigest = createHash("sha256")
    .update(JSON.stringify(checks.map(({ name, state }) => [name, state])))
    .digest("hex");

  return {
    cursor: {
      hostname,
      repository,
      pr,
      headSha: sha,
      baseSha: ref.object.sha,
      state: pull.merged ? "merged" : pull.state,
      isDraft: pull.draft,
      mergeState: pull.mergeable_state,
      checkDigest,
      seen: Object.fromEntries(
        Object.entries(feedback).map(([kind, items]) => [kind, [...items.keys()]]),
      ),
    },
    url: pull.html_url,
    checks,
    feedback,
  };
}

async function readBaseline(options) {
  const { cursor } = JSON.parse(await readFile(options.since, "utf8"));
  if (
    !cursor?.headSha ||
    !cursor.baseSha ||
    !cursor.state ||
    !cursor.checkDigest ||
    typeof cursor.repository !== "string" ||
    !Object.keys(FEEDBACK_ENDPOINTS).every((kind) => Array.isArray(cursor.seen?.[kind]))
  ) {
    throw new Error("invalid watch baseline. Take a new baseline without --since");
  }
  if (
    cursor.hostname !== options.hostname ||
    cursor.repository.toLowerCase() !== options.repository.toLowerCase() ||
    cursor.pr !== options.pr
  ) {
    throw new Error("baseline belongs to a different pull request");
  }
  return cursor;
}

function updates(previous, current, settled) {
  const { cursor, feedback } = current;
  const events = [];

  if (cursor.state !== previous.state || cursor.isDraft !== previous.isDraft) {
    events.push({ kind: "pr_state_changed", state: cursor.state, isDraft: cursor.isDraft });
  }
  if (cursor.headSha !== previous.headSha) {
    events.push({ kind: "head_changed", before: previous.headSha, after: cursor.headSha });
  }
  // Checks that still move wait one poll, so a half-registered set does not wake the agent.
  if (
    settled &&
    (cursor.headSha !== previous.headSha || cursor.checkDigest !== previous.checkDigest)
  ) {
    events.push({ kind: "checks_changed", headSha: cursor.headSha });
  }
  if (cursor.baseSha !== previous.baseSha) {
    events.push({ kind: "base_moved", before: previous.baseSha, after: cursor.baseSha });
  }
  if (MERGE_BLOCKERS.includes(cursor.mergeState) && cursor.mergeState !== previous.mergeState) {
    events.push({ kind: "merge_state_changed", mergeState: cursor.mergeState });
  }

  for (const [kind, items] of Object.entries(feedback)) {
    const seen = new Set(previous.seen[kind]);
    for (const [id, item] of items) {
      if (seen.has(id)) continue;
      events.push({ kind, id, author: item.user?.login ?? null, url: item.html_url });
    }
  }
  return events;
}

async function baseOverlap(options, event) {
  const { repository, pr } = options;
  const [files, moved] = await Promise.all([
    api(options, `repos/${repository}/pulls/${pr}/files?per_page=100`, { paginate: true }),
    api(options, `repos/${repository}/compare/${event.before}...${event.after}`),
  ]);
  const mine = new Set(files.flat().map((file) => file.filename));
  return (moved.files ?? [])
    .map((file) => file.filename)
    .filter((name) => mine.has(name))
    .sort();
}

function report(status, { cursor, url, checks }, events = []) {
  console.log(JSON.stringify({ status, url, cursor, checks, events }, null, 2));
}

async function main() {
  const options = parseOptions();
  if (!options) return;
  options.viewer = (await api(options, "user")).login;

  let previous = options.since ? await readBaseline(options) : null;
  const deadline = performance.now() + options.timeoutMs;
  let lastDigest = null;
  let failures = 0;

  for (;;) {
    let current;
    try {
      current = await snapshot(options);
      failures = 0;
    } catch (error) {
      if (!previous || !isTransient(error) || ++failures >= MAX_FAILED_POLLS) throw error;
      console.error(
        `watch-pr: poll failed (${failures}/${MAX_FAILED_POLLS}): ${errorMessage(error)}`,
      );
      await sleep(options.intervalMs);
      continue;
    }

    // A single comparison (--timeout-seconds 0) has no earlier poll to agree with.
    const settled = options.timeoutMs === 0 || current.cursor.checkDigest === lastDigest;
    lastDigest = current.cursor.checkDigest;

    const events = [];
    for (const event of previous ? updates(previous, current, settled) : []) {
      if (event.kind === "base_moved") {
        event.files = await baseOverlap(options, event);
        if (!event.files.length) continue;
      }
      events.push(event);
    }
    if (current.cursor.state !== "open") return report("closed", current, events);
    if (!previous) return report("baseline", current);
    if (events.length) return report("changed", current, events);

    // Base commits that do not touch this PR are not news. Move the baseline past them.
    previous = { ...previous, baseSha: current.cursor.baseSha };

    const remaining = deadline - performance.now();
    if (remaining <= 0) return report("timeout", current);
    await sleep(Math.min(remaining, options.intervalMs, 2_147_483_647));
  }
}

try {
  await main();
} catch (error) {
  console.error(`watch-pr: ${errorMessage(error)}`);
  process.exitCode = 1;
}
