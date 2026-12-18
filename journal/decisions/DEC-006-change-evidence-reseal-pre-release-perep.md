# DEC-006 — evidence-reseal-pre-release

| Поле | Значение |
|------|----------|
| Дата | 2026-12-18 |
| Intake | 20261218-2008-prodolzhay |
| Статус | принято |
| ADR | — |
| Заменяет | — |

**Контекст.** После brownfield `pre_release` ругается на `code_hash` и несинхронные акты. Пакетный `reseal-d-evidence.mjs` с `sp-verify --base HEAD` всё равно получает `proof_debt` на файлы `WitnessDone/OUTPUT/evidence/*.json`: префикс bookkeeping фабрики — `OUTPUT/`, а не `WitnessDone/OUTPUT/`.

**Решение.** Код brownfield зафиксирован в git (`3f4a2eb`+). Полный автоматический reseal D01–D11 **отложен** до DEC в фабрике (расширить BOOKKEEPING или `--base` только для evidence) либо ручной перепечати по одному D в отдельных сессиях. Скрипт `scripts/reseal-d-evidence.mjs` оставлен с `--base HEAD` и коммитом после шага.

**Альтернативы.** `merge-base origin/main` — накапливает весь brownfield как proof_debt. Игнорировать `pre_release` — отклонено для релиза.

**Чем подтверждено.** Логи reseal, `sp-verify --gate pre_release --skip-commands`; 85 тестов green на `main`.