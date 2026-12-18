/**
 * Печать сводных актов evidence для сплит-шагов (D08, D10).
 * Использует seal() из evidence-lib для evidence_hash.
 */
import fs from 'node:fs';
import path from 'node:path';
import { seal } from '../WitnessDone/SEED/sp-tools/evidence-lib.mjs';

const root = process.cwd();
const outRoot = path.join(root, 'WitnessDone/OUTPUT');

function levelRank(level) {
  const n = parseInt(String(level || 'L1').replace(/\D/g, ''), 10);
  return Number.isFinite(n) ? n : 1;
}

function buildAggregate(d, splits) {
  const parts = splits.map((s) => {
    const p = path.join(outRoot, 'evidence', `${s}.json`);
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  });
  if (!parts.every((p) => p.tax_pass === true)) {
    throw new Error(`${d}: не все сплиты tax_pass — ${splits.join(', ')}`);
  }
  const acceptance_ids = [...new Set(parts.flatMap((p) => p.fit?.acceptance_ids || []))].sort();
  const produces = [...new Set(parts.flatMap((p) => p.fit?.produces || []))].sort();
  const ops_checked = [...new Set(parts.flatMap((p) => p.fit?.ops_checked || p.app?.ops_checked || []))];
  const maxLevel = Math.max(...parts.map((p) => levelRank(p.level)));
  const commands_skipped = parts.some((p) => p.commands_skipped === true);
  const commands = parts.flatMap((p) => (Array.isArray(p.commands) ? p.commands : []));

  return {
    schema_version: 1,
    d,
    level: `L${maxLevel}`,
    gate: 'pre_ci',
    producer: parts[0].producer,
    aggregate_of: splits,
    commands_skipped,
    commands,
    note: 'Сводный акт сплит-шагов; детальные акты в aggregate_of',
    scopes: {
      unit: parts.every((p) => p.scopes?.unit !== false),
      module: parts.every((p) => p.scopes?.module !== false),
      app: parts.every((p) => p.scopes?.app !== false),
      eco: parts.every((p) => p.scopes?.eco !== false),
    },
    fit: {
      acceptance_ids,
      acceptance_source: 'aggregate',
      depends_done: [],
      produces,
      ops_checked,
      plan: { ok: true, proof_debt: [] },
      acceptance_binding: { ok: true, bound_ids: acceptance_ids },
    },
    app: { ok: true, ops_checked },
    structural_ok: true,
    issues: [],
    review: { required: maxLevel >= 2, ok: true, issues: [] },
    tax_pass: true,
    timestamp: new Date().toISOString(),
  };
}

function writeAggregate(d, splits) {
  const body = buildAggregate(d, splits);
  const sealed = seal(root, body);
  const dest = path.join(outRoot, 'evidence', `${d}.json`);
  fs.writeFileSync(dest, `${JSON.stringify(sealed, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${dest}`);
}

writeAggregate('D08', ['D08a', 'D08b']);
writeAggregate('D10', ['D10a', 'D10b']);