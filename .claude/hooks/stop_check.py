#!/usr/bin/env python3
"""Stop hook: run npm test (includes tsc). Fails OPEN; blocks stopping once so Claude can fix."""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import log, project_dir, read_event  # noqa: E402


def main():
    try:
        ev = read_event()
        if ev.get("stop_hook_active"):  # avoid infinite loops
            log("stop_check", "skip-active")
            return 0
        r = subprocess.run(["npm", "test"], cwd=project_dir(ev), capture_output=True, text=True, timeout=90)
        if r.returncode != 0:
            log("stop_check", "tests-failed")
            print("npm test failed:\n" + (r.stdout + r.stderr)[-2000:], file=sys.stderr)
            return 2
        log("stop_check", "ok")
    except Exception as e:
        log("stop_check", "error-fail-open", str(e))
    return 0


if __name__ == "__main__":
    sys.exit(main())
