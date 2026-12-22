#!/usr/bin/env node
// BINDER Media Studio license gate for the default package.
// Fails closed if Remotion, mediabunny, or rvfc-polyfill re-enter the
// default lockfiles or a scanned artifact tree. The optional component
// under optional/stickman-remotion is outside the default workspace and
// is not scanned as part of the default package.
// Usage: node scripts/check-license-gate.mjs [artifactDir ...]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const forbidden = [
  /(^|[\s'"/@])rvfc-polyfill([@\s'":/]|$)/m,
  /(^|[\s'"/])@remotion\//m,
  /(^|[\s'"/])@mediabunny\//m,
  /(^|[\s'"/])mediabunny@/m,
  /(^|[\s'"/])remotion@/m
];
const forbiddenDirs = new Set([
  'rvfc-polyfill',
  '@remotion',
  '@mediabunny',
  'mediabunny',
  'remotion'
]);

let failures = 0;
for (const lockfile of [
  'pnpm-lock.yaml',
  'apps/desktop/packaging/daemon-runtime/pnpm-lock.yaml'
]) {
  const path = join(rootDir, lockfile);
  if (!existsSync(path)) continue;
  // The rvfc-polyfill removal override itself is recorded in the
  // lockfile; that line is the removal, not a bundled component.
  const text = readFileSync(path, 'utf8')
    .replace(/^\s*rvfc-polyfill:\s*'-'\s*$/gm, '');
  for (const pattern of forbidden) {
    if (pattern.test(text)) {
      console.error(`license-gate: forbidden pattern ${pattern} in ${lockfile}`);
      failures += 1;
    }
  }
}

function scanArtifact(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (forbiddenDirs.has(entry.name)) {
      console.error(`license-gate: forbidden component in artifact: ${join(dir, entry.name)}`);
      failures += 1;
      continue;
    }
    if (entry.isDirectory()) scanArtifact(join(dir, entry.name));
  }
}

for (const artifact of process.argv.slice(2)) {
  const dir = resolve(artifact);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    console.error(`license-gate: artifact dir missing: ${dir}`);
    failures += 1;
    continue;
  }
  scanArtifact(dir);
}

if (failures > 0) {
  console.error(`license-gate: ${failures} failure(s)`);
  process.exit(1);
}
console.log('license-gate: default lockfiles and artifacts are clean');
