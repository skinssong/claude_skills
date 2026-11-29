#!/usr/bin/env node
// Launch the pinned mermaid-render-mcp through its real server.js.
//
// npm exposes the package's bin as a symlink. Node keeps that symlink in
// process.argv[1] while import.meta.url points at the real file, so the
// package's entry check fails and the server exits without speaking MCP.
// Running server.js by its real path avoids the symlink entirely.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const NAME = 'mermaid-render-mcp';
const VERSION = '1.3.0';
const PACKAGE = `${NAME}@${VERSION}`;
const cacheHome = process.env.XDG_CACHE_HOME || join(homedir(), '.cache');
const installRoot = join(cacheHome, 'claude-skills', NAME, VERSION);
const installServer = join(installRoot, 'node_modules', NAME, 'server.js');

function log(message) {
  process.stderr.write(`[mermaid] ${message}\n`);
}

function packageVersion(serverPath) {
  try {
    return JSON.parse(readFileSync(join(dirname(serverPath), 'package.json'), 'utf8')).version;
  } catch {
    return null;
  }
}

function resolvesFrom(serverPath, specifier) {
  try {
    createRequire(serverPath).resolve(specifier);
    return true;
  } catch {
    return false;
  }
}

function usable(serverPath, pinned = true) {
  if (!existsSync(serverPath)) return false;
  if (pinned && packageVersion(serverPath) !== VERSION) return false;
  return (
    resolvesFrom(serverPath, '@modelcontextprotocol/sdk/server/stdio.js') &&
    resolvesFrom(serverPath, '@mermaid-js/mermaid-cli')
  );
}

function npxCachedServers() {
  const root = join(homedir(), '.npm', '_npx');
  if (!existsSync(root)) return [];
  const found = [];
  for (const entry of readdirSync(root)) {
    const serverPath = join(root, entry, 'node_modules', NAME, 'server.js');
    if (!usable(serverPath)) continue;
    let mtime = 0;
    try {
      mtime = statSync(serverPath).mtimeMs;
    } catch {
      continue;
    }
    found.push({ serverPath, mtime });
  }
  return found.sort((a, b) => b.mtime - a.mtime).map((entry) => entry.serverPath);
}

function existingBrowser() {
  const candidates =
    process.platform === 'darwin'
      ? [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Chromium.app/Contents/MacOS/Chromium',
          join(homedir(), 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome'),
        ]
      : process.platform === 'win32'
        ? [
            join(
              process.env['PROGRAMFILES'] || 'C:\\Program Files',
              'Google',
              'Chrome',
              'Application',
              'chrome.exe',
            ),
            join(
              process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)',
              'Google',
              'Chrome',
              'Application',
              'chrome.exe',
            ),
          ]
        : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return candidates.find((candidate) => existsSync(candidate)) || null;
}

const browser = process.env.PUPPETEER_EXECUTABLE_PATH || existingBrowser();

function install() {
  log(`installing ${PACKAGE} into ${installRoot}`);
  if (!browser) log('no Chrome or Chromium found; npm will download a browser (about 150 MB)');
  const env = { ...process.env };
  if (browser && !env.PUPPETEER_EXECUTABLE_PATH) {
    env.PUPPETEER_EXECUTABLE_PATH = browser;
    env.PUPPETEER_SKIP_DOWNLOAD = '1';
  }
  const result = spawnSync(
    process.platform === 'win32' ? 'npm.cmd' : 'npm',
    ['install', '--prefix', installRoot, '--no-audit', '--no-fund', '--loglevel=error', PACKAGE],
    { stdio: ['ignore', 'ignore', 'inherit'], env, shell: process.platform === 'win32' },
  );
  if (result.status !== 0 || !usable(installServer)) {
    log(
      `install failed. Run this once, then restart Claude:\n` +
        `  npm install --prefix "${installRoot}" --no-audit --no-fund ${PACKAGE}`,
    );
    process.exit(result.status || 1);
  }
}

function findServer() {
  const override = process.env.MERMAID_RENDER_MCP_SERVER;
  if (override) {
    const serverPath = resolve(override);
    if (!usable(serverPath, false)) {
      log(`${serverPath} is not a usable ${NAME} installation`);
      process.exit(1);
    }
    return serverPath;
  }
  if (usable(installServer)) return installServer;
  const cached = npxCachedServers();
  if (cached.length > 0) return cached[0];
  install();
  return installServer;
}

if (process.argv.includes('--install')) {
  if (!usable(installServer)) install();
  log(`ready: ${installServer}`);
  process.exit(0);
}

const serverPath = realpathSync(findServer());
const env = { ...process.env };
if (!env.PUPPETEER_EXECUTABLE_PATH && browser) env.PUPPETEER_EXECUTABLE_PATH = browser;

const child = spawn(process.execPath, [serverPath], { stdio: 'inherit', env });

for (const signal of process.platform === 'win32' ? ['SIGINT', 'SIGTERM'] : ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => child.kill(signal));
}

child.on('error', (error) => {
  log(`failed to start ${serverPath}: ${error.message}`);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  process.exit(signal ? 1 : (code ?? 1));
});
