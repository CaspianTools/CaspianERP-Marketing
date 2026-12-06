// Serves public/ for the browser tests the way production does: through the
// Firebase Hosting emulator, so clean URLs, the short-link redirect and every
// header in firebase.json (the Content-Security-Policy included) are the ones
// the live site sends. A plain static server would 404 on /modules.
//
// It does not use firebase.json's own emulator block, because other work on
// the same machine may hold the default ports: it writes firebase.e2e.json
// (git-ignored) — the same hosting config, with the browser tests' own ports —
// next to firebase.json and starts the emulator from that. It has to sit in
// the repository root: the emulator reads `public` relative to the config
// file and does not serve an absolute path. The project is a `demo-` one,
// which the emulator runs fully offline — no sign-in, nothing deployed,
// nothing read from the real `caspianos` project. On Windows Playwright ends
// the server with a hard kill, so the file can stay behind; it is rewritten
// on every run.
//
// Playwright's webServer runs this; `node scripts/e2e/serve.mjs` also works
// on its own, to look at the site on http://127.0.0.1:9106.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORTS = { hosting: 9106, hub: 4406, logging: 4606 };
const FIREBASE_TOOLS = 'firebase-tools@15.38.1';
const PROJECT = 'demo-caspianerp-marketing';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const live = JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8'));
const configFile = path.join(root, 'firebase.e2e.json');

fs.writeFileSync(configFile, JSON.stringify({
  hosting: live.hosting,
  emulators: {
    hosting: { host: '127.0.0.1', port: PORTS.hosting },
    hub: { host: '127.0.0.1', port: PORTS.hub },
    logging: { host: '127.0.0.1', port: PORTS.logging },
    ui: { enabled: false },
    singleProjectMode: true,
  },
}, null, 2) + '\n');

// One command line, so the same string runs under sh and cmd.exe alike.
const command = `npx --yes ${FIREBASE_TOOLS} --config firebase.e2e.json`
  + ` emulators:start --only hosting --project ${PROJECT}`;
const child = spawn(command, { cwd: root, stdio: 'inherit', shell: true });

const stop = () => child.kill('SIGINT');
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
child.on('exit', (code) => {
  fs.rmSync(configFile, { force: true });
  process.exit(code ?? 0);
});
