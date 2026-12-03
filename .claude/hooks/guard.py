#!/usr/bin/env python3
"""PreToolUse safety guard. Fails CLOSED: any error or unparseable input blocks the call.
Exit 2 + stderr message = block; exit 0 = allow."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import log, read_event  # noqa: E402

BASH_BLOCKS = [
    (r"\brm\s+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r|--recursive\b.*--force|--force\b.*--recursive)\b", "rm -rf is blocked"),
    (r"\bgit\s+push\b.*(--force\b|--force-with-lease\b|\s-f\b)", "force-push is blocked"),
    (r"\bgit\s+reset\s+--hard\b", "git reset --hard is blocked"),
    (r"(^|[\s/])\.env(\.[\w.-]+)?(\s|$|['\"])", "touching .env files is blocked"),
]
SECRET_PATH = re.compile(r"(^|/)(\.env(\.[\w.-]+)?|credentials(\.json)?|\.aws/credentials|id_rsa|id_ed25519|[\w.-]+\.(pem|key))$")
PROTECTED_WRITE = re.compile(r"(^|/)(package-lock\.json|\.git/.*|dist/.*|log/.*)$")


def check(event):
    tool = event.get("tool_name", "")
    inp = event.get("tool_input") or {}
    if tool == "Bash":
        cmd = inp.get("command", "")
        for pat, msg in BASH_BLOCKS:
            if re.search(pat, cmd):
                return msg
    path = (inp.get("file_path") or "").replace("\\", "/")
    if tool in ("Read", "Edit", "Write") and SECRET_PATH.search(path):
        return f"access to secret/credential file blocked: {path}"
    if tool in ("Edit", "Write") and PROTECTED_WRITE.search(path):
        return f"protected path (generated or managed by tools): {path}"
    return None


def main():
    try:
        reason = check(read_event())
    except Exception as e:  # fail closed
        log("guard", "BLOCK", f"internal error: {e}")
        print(f"guard hook error (failing closed): {e}", file=sys.stderr)
        return 2
    if reason:
        log("guard", "BLOCK", reason)
        print(f"Blocked by guard hook: {reason}", file=sys.stderr)
        return 2
    log("guard", "allow")
    return 0


if __name__ == "__main__":
    sys.exit(main())
