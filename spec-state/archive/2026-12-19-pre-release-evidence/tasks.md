# Tasks: pre-release-evidence

- [x] 1.1 proposal + delta — pre_release evidence
  - Acceptance: `sp-verify --change pre-release-evidence --gate change` PASS.
- [x] 2.1 seal-aggregate + review D10 — Aggregate evidence D08/D10
  - Acceptance: `pre_release` без skip-commands/review для D08/D10.
- [x] 2.2 `sp-verify --gate runtime` — runtime-plan исполнен
  - Acceptance: `RELEASE-runtime-verify.json` `executed: true`, `tax_pass: true`.
- [x] 2.3 health bypass + D11/D01 reseal — middleware, runtime scripts
  - Acceptance: D01/D11 `tax_pass: true` на HEAD.
- [x] 3.1 `sp-verify --gate pre_release` — pre_release evidence
  - Acceptance: `RELEASE.json` `tax_pass: true`.
- [x] 4.1 archive + baseline platform — R05
  - Acceptance: change в `spec-state/archive/`, intake закрыт.