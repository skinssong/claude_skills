# Third-party notices

This repository contains skill instructions. It does not include the Mermaid
renderer, its dependencies, or a browser.

The `mermaid` skill launches the published package
[`mermaid-render-mcp`](https://github.com/tci-nebula/mermaid-mcp) through the
launcher in `bin/mermaid-server.mjs`. The launcher either reuses an existing
1.3.0 install or installs it with npm into a cache directory. The package and
everything it installs remain third-party software under their own licenses.

## Renderer

- **mermaid-render-mcp 1.3.0** — MIT License, Copyright (c) 2026 Nick Kovac.
  Source: https://github.com/tci-nebula/mermaid-mcp
  Package: https://www.npmjs.com/package/mermaid-render-mcp

## Runtime dependencies installed by npm

The pinned renderer resolves these (versions depend on its dependency ranges):

- **Mermaid** — MIT. https://github.com/mermaid-js/mermaid
- **@mermaid-js/mermaid-cli** — MIT. https://github.com/mermaid-js/mermaid-cli
- **@modelcontextprotocol/sdk** — MIT. https://github.com/modelcontextprotocol/typescript-sdk
- **dagre** — MIT. https://github.com/dagrejs/dagre
- **Puppeteer / puppeteer-core** — Apache-2.0. https://github.com/puppeteer/puppeteer
- **chromium-bidi** — Apache-2.0. https://github.com/ChromeDevTools/chromium-bidi
- **elkjs** — EPL-2.0. https://github.com/kieler/elkjs
- Fonts and icons pulled by mermaid-cli (Fontsource packages, Font Awesome Free,
  KaTeX) carry their own SIL OFL, CC BY, or MIT terms.

## Browser

Chrome or Chromium is **not distributed here**. On first install Puppeteer
downloads a browser unless `PUPPETEER_EXECUTABLE_PATH` points at an existing
one. Using that browser is subject to its own terms.

No third-party source, binaries, fonts, or browser files are stored in this
repository. The full license texts ship inside each installed npm package. If
you redistribute a bundle that includes those packages, include their licenses
and any required notices, and do not bundle Chrome or Chromium without checking
its terms.
