import contextlib
import importlib.machinery
import importlib.util
import io
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


SCRIPT = Path(__file__).parents[1] / "scripts" / "pr-wait"
loader = importlib.machinery.SourceFileLoader("pr_wait", str(SCRIPT))
spec = importlib.util.spec_from_loader(loader.name, loader)
pr_wait = importlib.util.module_from_spec(spec)
loader.exec_module(pr_wait)


def pull(merge_state="CLEAN"):
    return {
        "state": "OPEN", "url": "https://github.com/example/repo/pull/1",
        "baseRefName": "main", "headRefOid": "abcdef123456",
        "viewer": "viewer", "author": {"login": "author"},
        "baseRef": {"target": {"oid": "base123"}},
        "mergeStateStatus": merge_state,
        "comments": {"nodes": []}, "reviews": {"nodes": []},
        "reviewThreads": {"nodes": []},
    }


def check(name, bucket):
    return {"name": name, "bucket": bucket, "link": "https://example.test", "description": ""}


class WatcherTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.state_dir = patch.object(pr_wait, "STATE_DIR", Path(self.temp.name))
        self.state_dir.start()
        self.addCleanup(self.state_dir.stop)
        self.bots = patch.object(pr_wait, "GATING_BOTS", ())
        self.bots.start()
        self.addCleanup(self.bots.stop)

    def watcher(self, checks, required=(), merge_state="CLEAN"):
        watcher = pr_wait.Watcher("example/repo", 1, "ready", 20)
        watcher.required = set(required)
        watcher.fetch_pr = lambda: pull(merge_state)
        watcher.fetch_checks = lambda: checks
        watcher.behind = lambda *args: ""
        return watcher

    def poll_twice(self, watcher):
        with contextlib.redirect_stdout(io.StringIO()):
            watcher.poll()
            with self.assertRaises(SystemExit) as result:
                watcher.poll()
        return result.exception.code

    def test_ready_without_named_bot(self):
        self.assertEqual(self.poll_twice(self.watcher({"ci": check("ci", "pass")})), 0)

    def test_missing_required_check_is_pending(self):
        watcher = self.watcher({"ci": check("ci", "pass")}, {"ci", "security"})
        with contextlib.redirect_stdout(io.StringIO()):
            watcher.poll()
            watcher.poll()

    def test_named_bot_is_required_and_must_pass(self):
        pr_wait.GATING_BOTS = ("copilot",)
        watcher = self.watcher({"ci": check("ci", "pass"), "copilot": check("copilot", "pending")}, {"ci"})
        with contextlib.redirect_stdout(io.StringIO()):
            watcher.poll()
            watcher.poll()
        watcher = self.watcher({"ci": check("ci", "pass"), "copilot": check("copilot", "fail")}, {"ci"})
        with contextlib.redirect_stdout(io.StringIO()), self.assertRaises(SystemExit) as result:
            watcher.poll()
        self.assertEqual(result.exception.code, 1)
        watcher = self.watcher({"ci": check("ci", "pass"), "copilot": check("copilot", "pass")}, {"ci"})
        self.assertEqual(self.poll_twice(watcher), 0)

    def test_all_named_bots_must_finish(self):
        pr_wait.GATING_BOTS = ("copilot", "aikido")
        watcher = self.watcher({"ci": check("ci", "pass"), "copilot": check("copilot", "pass")}, {"ci"})
        with contextlib.redirect_stdout(io.StringIO()):
            watcher.poll()
            watcher.poll()
        watcher = self.watcher({"ci": check("ci", "pass"), "copilot": check("copilot", "pass"), "aikido": check("aikido", "pass")}, {"ci"})
        self.assertEqual(self.poll_twice(watcher), 0)

    def test_unresolved_thread_blocks_ready(self):
        watcher = self.watcher({"ci": check("ci", "pass")})
        pr = pull()
        pr["reviewThreads"]["nodes"] = [{"isResolved": False, "path": "a.py", "line": 1, "comments": {"nodes": [{"id": "c1", "url": "https://example.test/comment", "body": "fix", "author": {"login": "reviewer"}}]}}]
        watcher.fetch_pr = lambda: pr
        self.assertEqual(self.poll_twice(watcher), 1)

    def test_unknown_merge_state_is_not_ready(self):
        self.assertEqual(self.poll_twice(self.watcher({"ci": check("ci", "pass")}, merge_state="UNKNOWN")), 1)

    def test_new_head_wakes_any_change(self):
        watcher = self.watcher({"ci": check("ci", "pending")})
        watcher.until = "any-change"
        watcher.baseline = False
        watcher.state["head_oid"] = "old123456"
        with contextlib.redirect_stdout(io.StringIO()) as out, self.assertRaises(SystemExit) as result:
            watcher.poll()
        self.assertEqual(result.exception.code, 0)
        self.assertIn("head changed", out.getvalue())

    def test_event_state_persists_across_restart(self):
        watcher = self.watcher({})
        watcher.baseline = False
        with contextlib.redirect_stdout(io.StringIO()):
            watcher.emit("event:1", "first")
        watcher.save()
        restarted = self.watcher({})
        with contextlib.redirect_stdout(io.StringIO()) as out:
            restarted.emit("event:1", "first")
            restarted.emit("event:2", "second")
        self.assertNotIn("first", out.getvalue())
        self.assertIn("second", out.getvalue())

    def test_duplicate_lock_is_rejected(self):
        lock = pr_wait.lock("example/repo", 1)
        self.addCleanup(lock.close)
        with contextlib.redirect_stdout(io.StringIO()), self.assertRaises(SystemExit) as result:
            pr_wait.lock("example/repo", 1)
        self.assertEqual(result.exception.code, 2)

    def test_protection_read_error_does_not_look_unprotected(self):
        error = pr_wait.GhError("HTTP 403", False)
        with patch.object(pr_wait, "gh_lines", side_effect=error), self.assertRaises(pr_wait.GhError):
            pr_wait.required_checks("example/repo", "main")


if __name__ == "__main__":
    unittest.main()
