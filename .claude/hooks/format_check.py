#!/usr/bin/env python3
"""PostToolUse: type-check after .ts edits. Fails OPEN (never blocks); reports errors via exit 2 feedback."""
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import log, project_dir, read_event  # noqa: E402


def main():
    try:
        ev = read_event()
        path = (ev.get("tool_input") or {}).get("file_path", "")
        if not path.endswith(".ts"):
            log("format_check", "skip", path)
            return 0
        r = subprocess.run(["npx", "tsc", "--noEmit"], cwd=project_dir(ev), capture_output=True, text=True, timeout=60)
        if r.returncode != 0:
            log("format_check", "tsc-errors", path)
            print("tsc errors after edit:\n" + (r.stdout or r.stderr)[:2000], file=sys.stderr)
            return 2  # feedback to Claude; the edit already happened
        log("format_check", "ok", path)
    except Exception as e:
        log("format_check", "error-fail-open", str(e))
    return 0


if __name__ == "__main__":
    sys.exit(main())
