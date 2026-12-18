#!/usr/bin/env node
/**
 * Перепечать evidence D01–D11 (pre_ci) после brownfield. Требует чистого git tree.
 * D08/D10 — через seal-aggregate после D08a/b, D10a/b.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

const root = process.cwd();
const env = { ...process.env, NODE_ENV: 'test' };
const dirty = execSync('git status --porcelain', { cwd: root, encoding: 'utf8' }).trim();
if (dirty) {
  console.error('FAIL: рабочее дерево не чистое — закоммитьте изменения перед reseal');
  process.exit(1);
}

const steps = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08a', 'D08b', 'D09', 'D10a', 'D10b', 'D11'];
const failed = [];
for (const d of steps) {
  console.log(`\n=== ${d} pre_ci ===`);
  const r = spawnSync('node', ['WitnessDone/SEED/sp-tools/sp-verify.mjs', '--d', d, '--gate', 'pre_ci', '--root', '.'], {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  if (r.status !== 0 && r.status !== 2) {
    console.error(`verify exited ${r.status} for ${d}`);
    process.exit(r.status ?? 1);
  }
  try {
    const act = JSON.parse(
      fs.readFileSync(path.join(root, 'WitnessDone/OUTPUT/evidence', `${d}.json`), 'utf8'),
    );
    if (!act.tax_pass) failed.push(d);
  } catch {
    failed.push(d);
  }
}

console.log('\n=== seal D08/D10 aggregates ===');
execSync('node scripts/seal-aggregate-evidence.mjs', { cwd: root, stdio: 'inherit' });

console.log('\n=== evidence-sync ===');
const sync = spawnSync('node', ['WitnessDone/SEED/sp-tools/sp-verify.mjs', '--gate', 'evidence-sync', '--root', '.'], {
  cwd: root,
  env,
  stdio: 'inherit',
});

if (failed.length) {
  console.error('\nFAIL tax_pass:', failed.join(', '));
  process.exit(1);
}
process.exit(sync.status === 0 ? 0 : 1);