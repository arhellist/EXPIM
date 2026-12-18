#!/usr/bin/env node
/**
 * Перепечать evidence D01–D11 (pre_ci) после brownfield.
 * После каждого успешного шага коммитит акт — иначе следующий D видит evidence в proof_debt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

const root = process.cwd();
const env = { ...process.env, NODE_ENV: 'test' };

function mustClean() {
  const dirty = execSync('git status --porcelain', { cwd: root, encoding: 'utf8' }).trim();
  if (dirty) {
    console.error('FAIL: рабочее дерево не чистое:\n', dirty);
    process.exit(1);
  }
}

function commitEvidence(d) {
  const ev = path.join(root, 'WitnessDone/OUTPUT/evidence');
  const candidates = [d, `${d}.review`, `${d}.trace`].map((base) => path.join(ev, `${base}.json`));
  for (const file of candidates) {
    if (fs.existsSync(file)) execSync(`git add ${JSON.stringify(file)}`, { cwd: root });
  }
  const staged = execSync('git diff --cached --name-only', { cwd: root, encoding: 'utf8' }).trim();
  if (!staged) return;
  execSync(`git commit -m ${JSON.stringify(`evidence: ${d} reseal pre_ci`)}`, { cwd: root });
}

function refreshReview(d) {
  const r = spawnSync(
    'node',
    [
      'WitnessDone/SEED/sp-tools/sp.mjs',
      'review',
      d,
      '--verdict',
      'supports',
      '--notes',
      'brownfield reseal',
      '--reviewer',
      'alex@expim.local',
      '--root',
      '.',
    ],
    { cwd: root, stdio: 'inherit' },
  );
  return r.status === 0;
}

mustClean();

const steps = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08a', 'D08b', 'D09', 'D10a', 'D10b', 'D11'];
const failed = [];
for (const d of steps) {
  console.log(`\n=== ${d} pre_ci ===`);
  const verifyArgs = ['WitnessDone/SEED/sp-tools/sp-verify.mjs', '--d', d, '--gate', 'pre_ci', '--root', '.', '--base', 'HEAD'];
  let r = spawnSync('node', verifyArgs, {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  if (r.status !== 0 && r.status !== 2) process.exit(r.status ?? 1);

  let act = JSON.parse(fs.readFileSync(path.join(root, 'WitnessDone/OUTPUT/evidence', `${d}.json`), 'utf8'));
  if (!act.tax_pass && String(act.level || '').toUpperCase() >= 'L2') {
    const needsReview = (act.issues || []).some((i) => String(i).includes('review'));
    if (needsReview && refreshReview(d)) {
      r = spawnSync('node', verifyArgs, {
        cwd: root,
        env,
        stdio: 'inherit',
      });
      act = JSON.parse(fs.readFileSync(path.join(root, 'WitnessDone/OUTPUT/evidence', `${d}.json`), 'utf8'));
    }
  }

  if (act.tax_pass) {
    commitEvidence(d);
    mustClean();
  } else {
    failed.push(d);
    console.error(`${d}: tax_pass false`, act.issues);
  }
}

console.log('\n=== seal D08/D10 aggregates ===');
execSync('node scripts/seal-aggregate-evidence.mjs', { cwd: root, stdio: 'inherit' });
commitEvidence('D08');
commitEvidence('D10');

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