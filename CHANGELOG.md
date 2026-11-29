# Changelog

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
