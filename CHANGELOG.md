# Changelog

## 0.1.2 — 2026-11-29

- Point the mermaid skill's manual-install instructions at the launcher and
  explain why the package's `npx` command fails on Node 22.

## 0.1.1 — 2026-11-29

- Launch the renderer through `bin/mermaid-server.mjs`, which runs the
  package's real `server.js` instead of its `npx` bin shim. The shim is a
  symlink, and under Node 22 the package's entry check compares the symlink
  path against the real module URL, decides it is being imported, and exits
  without speaking MCP. Direct `node server.js` works, so the launcher uses
  that path.
- The launcher reuses a compatible `mermaid-render-mcp@1.3.0` already in the
  npx cache, otherwise installs that exact version into
  `~/.cache/claude-skills/mermaid-render-mcp/1.3.0`. It uses an existing Chrome
  or Chromium when it finds one, so the browser is not re-downloaded.
- Add `--install` to warm the install before Claude's MCP health check.
- Point the manual install at the launcher instead of `npx`.

## 0.1.0 — 2026-11-29

- Package the two skills as a Claude Code plugin with a self-hosted marketplace
  manifest.
- Pin the Mermaid renderer to `mermaid-render-mcp@1.3.0`; a fresh install resolves
  mermaid-cli 11, which supports SVG, PNG and PDF.
- Add third-party notices for the renderer, its dependencies and the browser.
- Update the Mermaid skill's drawing rules: 5-9 core nodes, color by layer or
  role, `neutral` theme with explicit colors, and a legend when more than three
  colors carry meaning.
- Document PNG/PDF failures on installs that resolve mermaid-cli 12, with an SVG
  fallback.
