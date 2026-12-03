---
paths:
  - "tests/**"
  - "scripts/**"
---
# Testing
- App tests live in `tests/*.test.js`, use Node's built-in `node:test`, and import compiled code from `dist/` (`npm test` builds first). Add new files to the `test` script in package.json.
- Hook tests live in `tests/hooks/test_hooks.py` (`python3 -m unittest discover -s tests/hooks`). Every hook change needs an allow case and a block case.
- Tests must not call the network or need the mock server; test pure functions and log parsing.
- Scripts must export their testable functions and guard `main()` with `require.main === module`.
