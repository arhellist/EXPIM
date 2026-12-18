# Design: pre-release-evidence

## Изменения

| Область | Файл | Действие |
|---------|------|----------|
| Печать агрегатов | `scripts/seal-aggregate-evidence.mjs` | `commands_skipped` наследуется от сплитов; merge `commands` |
| Review | CLI `sp review D10` | после reseal агрегата |
| Runtime | `sp-verify --gate runtime` | акт `RELEASE-runtime-verify.json` |

## Совместимость

Только Witness Done / evidence; runtime EXPIM без изменений контрактов.