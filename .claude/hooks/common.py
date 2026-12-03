"""Shared helpers for Claude Code hooks: read stdin JSON, log decisions."""
import json
import os
import sys
import time

HOOK_DIR = os.path.dirname(os.path.abspath(__file__))
LOG_FILE = os.path.join(HOOK_DIR, "hooks.log")


def read_event():
    return json.loads(sys.stdin.read() or "{}")


def log(hook, decision, detail=""):
    """Append one line to the gitignored hooks.log. Never raises."""
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(f"{time.strftime('%Y-%m-%dT%H:%M:%S')} {hook} {decision} {detail}\n")
    except OSError:
        pass


def project_dir(event):
    return os.environ.get("CLAUDE_PROJECT_DIR") or event.get("cwd") or os.getcwd()
