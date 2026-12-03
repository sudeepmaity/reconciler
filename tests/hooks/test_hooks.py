"""Run: python3 -m unittest discover -s tests/hooks"""
import json
import os
import subprocess
import sys
import unittest

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
HOOKS = os.path.join(ROOT, ".claude", "hooks")


def run(script, event, raw=None):
    return subprocess.run([sys.executable, os.path.join(HOOKS, script)],
                          input=raw if raw is not None else json.dumps(event),
                          capture_output=True, text=True, cwd=ROOT,
                          env={**os.environ, "CLAUDE_PROJECT_DIR": ROOT})


def bash(cmd):
    return {"tool_name": "Bash", "tool_input": {"command": cmd}}


def tool(name, path):
    return {"tool_name": name, "tool_input": {"file_path": path}}


class GuardTests(unittest.TestCase):
    def assertBlocked(self, ev):
        r = run("guard.py", ev)
        self.assertEqual(r.returncode, 2, r.stdout + r.stderr)
        self.assertIn("Blocked", r.stderr)

    def assertAllowed(self, ev):
        self.assertEqual(run("guard.py", ev).returncode, 0)

    def test_blocks_destructive_bash(self):
        for c in ["rm -rf /", "rm -fr dist", "git push --force origin main", "git push -f", "git reset --hard HEAD~1", "cat .env"]:
            with self.subTest(c=c):
                self.assertBlocked(bash(c))

    def test_allows_safe_bash(self):
        for c in ["npm run build", "git status", "git push origin feat/x", "rm file.txt", "ls .envrc-docs"]:
            with self.subTest(c=c):
                self.assertAllowed(bash(c))

    def test_blocks_secret_reads_and_protected_writes(self):
        self.assertBlocked(tool("Read", "/x/.env"))
        self.assertBlocked(tool("Read", "/x/.env.local"))
        self.assertBlocked(tool("Edit", "/x/package-lock.json"))
        self.assertBlocked(tool("Write", "/x/dist/index.js"))
        self.assertBlocked(tool("Write", "C:\\x\\log\\run.log"))

    def test_allows_normal_files(self):
        self.assertAllowed(tool("Edit", "/x/src/index.ts"))
        self.assertAllowed(tool("Read", "/x/package.json"))

    def test_fails_closed_on_bad_input(self):
        r = run("guard.py", None, raw="not json")
        self.assertEqual(r.returncode, 2)


class FormatCheckTests(unittest.TestCase):
    def test_skips_non_ts(self):
        self.assertEqual(run("format_check.py", tool("Edit", "/x/README.md")).returncode, 0)

    def test_fails_open_on_bad_input(self):
        self.assertEqual(run("format_check.py", None, raw="not json").returncode, 0)

    def test_ts_edit_passes_typecheck(self):
        self.assertEqual(run("format_check.py", tool("Edit", os.path.join(ROOT, "src", "index.ts"))).returncode, 0)


class StopCheckTests(unittest.TestCase):
    def test_skips_when_stop_hook_active(self):
        self.assertEqual(run("stop_check.py", {"stop_hook_active": True}).returncode, 0)

    def test_fails_open_on_bad_input(self):
        self.assertEqual(run("stop_check.py", None, raw="not json").returncode, 0)


if __name__ == "__main__":
    unittest.main()
