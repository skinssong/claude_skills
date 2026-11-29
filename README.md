# Claude skills

Two skills I reach for constantly: one reviews what just happened, the other draws what I
am about to explain.

| Skill | What it does | Needs |
|---|---|---|
| [`debrief`](skills/debrief) | Reviews the exchange that just finished — what was asked, what was delivered, where the agent guessed — as a one-page report and a decision-path timeline | Python 3.9+, standard library only |
| [`mermaid`](skills/mermaid) | Draws a diagram as an image rather than a code block, by rendering Mermaid syntax through the `mermaid` MCP server | Node 18+, the pinned `mermaid-render-mcp`, and Chrome or Chromium |

![The debrief of the exchange that built this skill: goals across the top, time running left to right, three forks on the spine, failures and recoveries hanging below as branches](skills/debrief/docs/build-timeline.png)

## debrief

`/debrief` reads the current session's transcript and turns the last exchange into three
files: a `report.md` with what was asked, what was delivered, what was actually checked,
and the decisions phase by phase; a `figure.svg` timeline where position is time, filled
dots are what held, coloured branches are where the work deviated, diamonds are forks
where an option was set aside; and a `figure.mmd` if you want to edit the diagram.

The rule that keeps it honest: every quote in the report is checked against the
transcript, and the render fails if one is not there verbatim.

A worked example ships with the skill, together with the `debrief.json` it was rendered
from: **building this skill** — [report.md](skills/debrief/example/build/report.md) ·
[debrief.json](skills/debrief/example/build/debrief.json). It is the timeline in the
screenshot above: three forks, among them whether to build immediately and how to identify
the current session.

- Design notes: [architecture](skills/debrief/docs/debrief-architecture.svg) ·
  [colour scheme](skills/debrief/reference/colour-scheme.md)
- Optional `--trace` produces `trace.html`, an interactive view of every tool call
  (needs the [trajectory-tree](https://github.com/goatliamia/trajectory-tree) viewer,
  installed outside this repo).

## mermaid

Ask for a diagram and you get a file, not a fenced code block. The skill covers when to
render versus print source, where to write the file, which format to pick, and the
drawing rules that keep a diagram from becoming a wall of boxes.

![A flowchart rendered to an image: an idea becomes Mermaid syntax, then a format choice, then SVG, PNG or PDF](skills/mermaid/docs/flowchart.png)

![A sequence diagram rendered to an image: User asks Claude, Claude calls the mermaid server, the file is written](skills/mermaid/docs/sequence.png)

### Default vs. the skill

![Two diagrams of the same architecture: stock Mermaid on the left with uniform lavender nodes and smooth curves; the skill's version on the right with blue clients, green services, orange data stores and neo-style edges](skills/mermaid/docs/style-comparison.png)

Stock Mermaid fills every node the same lavender. The skill adds role colors, a neutral
theme, and a 5–9 core-node limit; this example already fits, so nothing is collapsed. The
left panel uses the pinned Mermaid 11 renderer. The right panel shows the same rules with
Mermaid 12's `neo` edges, while the plugin's 1.3.0 pin keeps the smooth curves.

The renderer itself is a third-party MCP server,
[`mermaid-render-mcp`](https://github.com/tci-nebula/mermaid-mcp) (MIT); this folder holds
the instructions and conventions, not the server. The plugin below starts the pinned
version automatically through [`bin/mermaid-server.mjs`](bin/mermaid-server.mjs). For a
manual install, point Claude at the same launcher:

```bash
claude mcp add mermaid -- node "$(pwd)/bin/mermaid-server.mjs"
```

The launcher runs the package's real `server.js` rather than its `npx` bin shim. The shim
is a symlink, and under Node 22 the package's entry check treats the symlink as an import
and exits before the MCP handshake, so `npx -y mermaid-render-mcp` fails even though the
server itself is fine.

On first launch the launcher reuses a compatible 1.3.0 install already in the npx cache,
or installs `mermaid-render-mcp@1.3.0` into
`~/.cache/claude-skills/mermaid-render-mcp/1.3.0` (override the cache root with
`XDG_CACHE_HOME`). That npm step can take a few minutes, longer than Claude's MCP health
check, so you can warm it first:

```bash
node bin/mermaid-server.mjs --install
```

It uses an existing Chrome or Chromium when it finds one and otherwise lets npm download
a browser (~150 MB); set `PUPPETEER_EXECUTABLE_PATH` to choose a browser yourself. The
pinned 1.3.0 resolves mermaid-cli 11, which supports PNG and PDF. If an existing install
resolves mermaid-cli 12, that release removed the `-w` and `--pdfFit` flags the server
passes; render SVG and rasterise or convert it locally, or pin mermaid-cli 11.

Third-party licenses, dependency terms, and the browser note are in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Install

### As a Claude Code plugin

This repository is a plugin with both skills and the mermaid MCP server. Install it
from its own marketplace:

```bash
claude plugin marketplace add skinssong/claude_skills
claude plugin install claude-skills@claude-skills
```

For local development, load the directory directly:

```bash
claude --plugin-dir /path/to/claude-skills
```

The plugin starts the pinned renderer itself, so no separate `claude mcp add` is needed.
If you already have an MCP server named `mermaid`, use one or the other, not both.

If the plugin's MCP server shows a failed connection on first install, the renderer's npm
install probably outlived Claude's health check. Let it finish once with the command above,
then reconnect the server or restart Claude.

### Manual skills and MCP

```bash
./install.sh
claude mcp add mermaid -- node "$(pwd)/bin/mermaid-server.mjs"
```

`install.sh` symlinks each folder under `skills/` into `~/.claude/skills/`, so edits in
this repo are live. Set `CLAUDE_SKILLS_DIR` to link somewhere else. A folder that already
exists and is not a symlink is skipped rather than overwritten — if you already have a
copy of a skill installed there, move it aside first
(`mv ~/.claude/skills/debrief ~/.claude/skills/debrief.bak`) so the link can take its
place.

## Layout

```
.claude-plugin/
  plugin.json      Plugin metadata
  marketplace.json Self-hosted marketplace entry
.mcp.json          Mermaid MCP server entry
bin/
  mermaid-server.mjs  Resolves a pinned renderer install and runs its server.js
skills/
  debrief/       SKILL.md · scripts/ · reference/ · example/build/ · docs/
  mermaid/       SKILL.md · docs/
install.sh       Manual symlink installer
THIRD_PARTY_NOTICES.md
CHANGELOG.md
```

## Notes

- `debrief` reads `~/.claude/projects/*/<session>.jsonl`. That format is undocumented and
  changes with Claude Code releases; this is the part of the repo most likely to need
  maintenance.
- The example under `skills/debrief/example/build/` ships its `debrief.json` so the
  rendering inputs are visible; the transcript itself is not committed, and neither is the
  generated 3 MB `trace.html`.
- MIT licensed — see [LICENSE](LICENSE). Third-party terms are in
  [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Release notes are in
  [CHANGELOG.md](CHANGELOG.md).
