#!/usr/bin/env node
// Repo health check for the hackathon workflow. Read-only: it never changes anything.
// Run: node scripts/doctor.mjs
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0;
let warns = 0;
const ok = (m) => console.log(`  OK    ${m}`);
const warn = (m) => { warns++; console.log(`  WARN  ${m}`); };
const fail = (m) => { fails++; console.log(`  FAIL  ${m}`); };

function which(cmd, args = ['--version']) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n')[0];
  } catch { return null; }
}

console.log('Hackathon workflow — doctor\n');

console.log('Required now (ideation onward):');
const major = Number(process.versions.node.split('.')[0]);
major >= 20 ? ok(`Node.js ${process.versions.node}`) : fail(`Node.js ${process.versions.node}: the plugin needs Node 20 or newer`);

const git = which('git');
git ? ok(git) : fail('git not found on PATH');

const bash = which('bash', ['-c', 'echo bash-ok']);
bash === 'bash-ok' ? ok('bash available (plugin hooks run through it)') : fail('bash not found: install Git for Windows so plugin hooks can run');

const statePath = path.join(root, '.hackathon', 'state.json');
if (!existsSync(statePath)) {
  fail('.hackathon/state.json missing: run /win-hackathon:init');
} else {
  try {
    const raw = readFileSync(statePath, 'utf8');
    const s = JSON.parse(raw);
    raw.includes('\r\n') ? warn('state.json has CRLF line endings (see .gitattributes; run: git add --renormalize .)') : null;
    s.schema_version >= 5 ? ok(`.hackathon/state.json valid (schema v${s.schema_version})`) : warn(`state.json schema v${s.schema_version}: the plugin migrates it automatically`);
  } catch (e) { fail(`.hackathon/state.json is not valid JSON: ${e.message}`); }
}

for (const f of ['AGENTS.md', 'CLAUDE.md', '.claude/settings.json']) {
  existsSync(path.join(root, f)) ? ok(f) : fail(`${f} missing`);
}
try {
  const settings = JSON.parse(readFileSync(path.join(root, '.claude', 'settings.json'), 'utf8'));
  const enabled = Object.keys(settings.enabledPlugins ?? {});
  for (const p of ['win-hackathon@win-hackathon', 'superpowers@claude-plugins-official']) {
    enabled.includes(p) ? ok(`plugin declared: ${p}`) : fail(`plugin not declared in .claude/settings.json: ${p}`);
  }
} catch { /* already reported above */ }

console.log('\nNeeded later (build / ship / submit). Install before those phases:');
which('docker') ? ok('docker') : warn('docker not found: :ship uses it for container builds');
which('gh') ? ok('GitHub CLI (gh)') : warn('gh not found: :ship uses it for CI setup (https://cli.github.com)');
which('aws') ? ok('AWS CLI') : warn('aws CLI not found: needed to deploy to AWS (https://aws.amazon.com/cli/)');
which('python') || which('python3') ? ok('python') : warn('python not found: only needed if your stack uses Python');

console.log(`\n${fails} fail, ${warns} warn`);
process.exit(fails > 0 ? 1 : 0);
