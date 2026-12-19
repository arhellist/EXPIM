import { execSync } from 'node:child_process';
import path from 'node:path';
import { recalculateAllProductsFromEpoch } from '@/infrastructure/recalc/recalculateProductFromDate';

const root = path.resolve(__dirname, '../..');

let migrateDone = false;
/** Серия setup-ов: один migrate, seed+recalc перед каждым DB-файлом (без параллели). */
let setupChain: Promise<void> = Promise.resolve();

function defaultDatabaseUrl(): void {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'postgresql://expim:expim@localhost:5433/expim?schema=public';
  }
  if (!process.env.EXPIM_SEED_FAST) {
    process.env.EXPIM_SEED_FAST = '1';
  }
}

function runSeed(): void {
  execSync('npm run seed', {
    cwd: root,
    stdio: 'pipe',
    env: { ...process.env, EXPIM_SEED_FAST: '1', EXPIM_SEED_SKIP_DEMO: '1' },
  });
}

/** Готовит БД для интеграционного файла: migrate один раз, затем чистый fast-seed. */
export function ensureTestDatabase(): Promise<void> {
  defaultDatabaseUrl();
  setupChain = setupChain.then(async () => {
    if (!migrateDone) {
      execSync('npx prisma migrate deploy', { cwd: root, stdio: 'pipe' });
      migrateDone = true;
    }
    runSeed();
    await recalculateAllProductsFromEpoch();
  });
  return setupChain;
}