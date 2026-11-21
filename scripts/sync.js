#!/usr/bin/env node
/**
 * Syncs CONVENTIONS.md into the AGENTS.md of every repo listed in projects.json.
 *
 * Usage: node scripts/sync.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const START = '<!-- SHARED CONVENTIONS: START (auto-generated from mikedoescodes repo — do not edit by hand, edit CONVENTIONS.md there instead) -->';
const END = '<!-- SHARED CONVENTIONS: END -->';

const standardsDir = path.resolve(__dirname, '..');
const conventions = fs.readFileSync(path.join(standardsDir, 'CONVENTIONS.md'), 'utf8').trim();
const projects = JSON.parse(fs.readFileSync(path.join(standardsDir, 'projects.json'), 'utf8'));

const block = `${START}\n\n${conventions}\n\n${END}`;

for (const project of projects) {
  // A repo listed here but not checked out on this machine used to crash
  // the whole run on the first write, before any later repo was synced.
  if (!fs.existsSync(project.path)) {
    console.warn(`Skipped: ${project.name} - ${project.path} not found`);
    continue;
  }
  const agentsPath = path.join(project.path, 'AGENTS.md');

  let existing = '';
  if (fs.existsSync(agentsPath)) {
    existing = fs.readFileSync(agentsPath, 'utf8');
  }

  let updated;
  if (existing.includes(START) && existing.includes(END)) {
    const before = existing.slice(0, existing.indexOf(START));
    const after = existing.slice(existing.indexOf(END) + END.length);
    updated = `${before}${block}${after}`;
  } else {
    updated = existing.trim().length > 0
      ? `${block}\n\n${existing.trim()}\n`
      : `${block}\n`;
  }

  fs.writeFileSync(agentsPath, updated);
  console.log(`Synced: ${project.name} -> ${agentsPath}`);

  const hooksDir = path.join(project.path, '.githooks');
  fs.mkdirSync(hooksDir, { recursive: true });
  fs.copyFileSync(
    path.join(standardsDir, '.githooks', 'pre-push'),
    path.join(hooksDir, 'pre-push')
  );
  fs.chmodSync(path.join(hooksDir, 'pre-push'), 0o755);
  try {
    execSync('git config core.hooksPath .githooks', { cwd: project.path });
    console.log(`  hook installed: ${project.name}/.githooks/pre-push`);
  } catch (e) {
    console.warn(`  could not set core.hooksPath for ${project.name} — set it manually.`);
  }
}
