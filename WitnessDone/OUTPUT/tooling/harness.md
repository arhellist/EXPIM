# Agent harness

Loop: CONTEXT_PACK → код по D → lint/typecheck/test → `node WitnessDone/SEED/sp-tools/sp-verify.mjs --d Dxx --gate pre_ci` → progress.d fragment → merge.

`done` только при `tax_pass: true` в `OUTPUT/evidence/Dxx.json`.

Вход: `sp status` → `sp intake` → `sp next` → `sp decide` до кода.