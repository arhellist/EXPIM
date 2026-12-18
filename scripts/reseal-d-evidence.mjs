#!/usr/bin/env node
/**
 * Перепечать evidence D01–D11 (pre_ci) после brownfield. Требует чистого git tree.
 * D08/D10 — через seal-aggregate после D08a/b, D10a/b.
 */
import { execSync } from 'node:child_process';

const root = process.cwd();
const env = { ...process.env, NODE_ENV: 'test' };
const dirty = execSync('git status --porcelain', { cwd: root, encoding: 'utf8' }).trim();
if (dirty) {
  console.error('FAIL: рабочее дерево не чистое — закоммитьте изменения перед reseal');
  process.exit(1);
}

const steps = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08a', 'D08b', 'D09', 'D10a', 'D10b', 'D11'];
for (const d of steps) {
  console.log(`\n=== ${d} pre_ci ===`);
  execSync(`node WitnessDone/SEED/sp-tools/sp-verify.mjs --d ${d} --gate pre_ci --root .`, {
    cwd: root,
    env,
    stdio: 'inherit',
  });
}

console.log('\n=== seal D08/D10 aggregates ===');
execSync('node scripts/seal-aggregate-evidence.mjs', { cwd: root, stdio: 'inherit' });

console.log('\n=== evidence-sync ===');
execSync('node WitnessDone/SEED/sp-tools/sp-verify.mjs --gate evidence-sync --root .', {
  cwd: root,
  env,
  stdio: 'inherit',
});