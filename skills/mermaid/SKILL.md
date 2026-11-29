---
name: mermaid
description: Draw a diagram as an image, not source — render Mermaid syntax to SVG, PNG or PDF with the mermaid MCP server. Use when the user asks for a diagram, flowchart, sequence diagram, state machine, or a picture of how something flows, connects or is structured.
---

# Mermaid

Turn a description into a diagram file. The deliverable is an image the user can open, not a
code block: when the `mermaid` MCP server is available, every diagram you are asked for is
rendered and shown, and the source is printed only when they ask for it.

## Steps

1. **Write the diagram** in Mermaid syntax — `flowchart`, `sequenceDiagram`, `stateDiagram-v2`,
   `erDiagram`, `classDiagram`, `gantt`, `mindmap`. Pick the shape that matches the question:
   a flow reads as a flowchart, an interaction as a sequence, structure as a class or ER
   diagram.

2. **Render it** with the `mermaid` MCP tool `render_diagram`:

   - `syntax` — the diagram definition.
   - `format` — `svg` by default. `png` for a bitmap, `pdf` for print; `drawio` only for
     flowcharts that must be edited by hand. The pinned renderer (`mermaid-render-mcp@1.3.0`)
     resolves mermaid-cli 11 and supports PNG and PDF. If an existing install resolves
     mermaid-cli 12, it removed the `-w` and `--pdfFit` flags and those formats fail with
     `unknown option` — write the SVG and rasterise or convert it locally instead of
     retrying.
   - `output_path` — an absolute path inside the user's project. Never leave the only copy
     in a temp directory.
   - `theme` — `neutral` when you use explicit `classDef`/`style` colours; otherwise
     `default`, `dark` or `forest` to match the document. `background` — a CSS colour.

3. **Confirm the file exists** and is non-trivial in size, then show it with the file-send
   tool. If the render returns an error, the message usually names the offending line —
   fix the syntax and render again rather than falling back to source.

4. **Say one sentence about what the diagram shows**, then stop. Do not paste the source
   under the image; it duplicates the picture in a worse format.

## Where to write

- Documentation lives next to the document it belongs to — `docs/`, the project root, or
  whatever folder the user names.
- Use a descriptive file name (`payment-flow.svg`, not `diagram1.svg`).
- When the diagram will be embedded in a README or Markdown page, write `svg`; it stays
  sharp at any size and is a few kilobytes.

## Drawing rules

- **A diagram earns its place by removing words.** If the same information fits in three
  sentences, write the sentences.
- **One idea per node.** Labels are phrases, not paragraphs; break long ones with `<br/>`.
- **Order the eye**: left to right for processes, top to bottom for hierarchies.
- **Show the core.** Aim for roughly 5-9 nodes: the ideas and flows that carry the
  point. Group incidental details into a few labeled nodes or subgraphs; do not draw
  every component unless the user asks for a complete map.
- **Colour by layer or role.** Use `classDef` or `style` with a small accessible palette
  and pass `theme: "neutral"` so the colours stay readable. Add a short legend when more
  than three colours carry meaning.
- **Get the structure right before dressing it** — nodes and edges first, then classes
  and themes.

## When the server is missing

The renderer is an MCP server (`mermaid-render-mcp`, MIT), not part of this folder. The
plugin configures it automatically. For a manual install, from a checkout of this repo:

```bash
claude mcp add mermaid -- node "$(pwd)/bin/mermaid-server.mjs"
```

That launcher runs the package's real `server.js`; its `npx` bin is a symlink that exits
before the MCP handshake under Node 22. The launcher installs the pinned 1.3.0 into a
cache on first use, reusing an existing Chrome or Chromium when it finds one (otherwise
npm downloads a browser, ~150 MB; set `PUPPETEER_EXECUTABLE_PATH` to choose one).
Without the server, write the Mermaid source to a `.mmd` file,
tell the user the diagram is ready as source, and give them the install command — never
silently skip the image.

Third-party licenses and the browser note:
https://github.com/skinssong/claude_skills/blob/main/THIRD_PARTY_NOTICES.md
