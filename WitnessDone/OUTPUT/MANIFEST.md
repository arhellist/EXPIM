# OUTPUT MANIFEST

> Полный greenfield-прогон с волны A, 2025-12-18 (перезапуск).

## Мета

| Поле | Значение |
|------|----------|
| Проект | EXPIM — управленческая аналитика |
| MODE | brownfield |
| Режим прогона | full |
| PROJECT_ROOT | `/home/alex/Документы/Проекты/EXPIM` |
| FACTORY_PATH (путь к фабрике) | `WitnessDone/` |
| Дата старта прогона | 2025-12-18 |
| Версия фабрики | 1.37.0 |
| Профиль | custom |
| Отклонения от профиля | data-platform + web UI; skip auth-jwt, redis, rate-limit |
| Язык артефактов | русский |
| design_input | present |
| coverage_matrix | done |
| wave | C4 |
| wave_status | done |
| c_subwave | C4 |
| c2_batch | all |
| last_completed_step | R05 |
| Текущий шаг | brownfield / change-цикл (R02+) |
| R01_baseline_specs | done |
| spec-state домены | auth, inventory, reporting, integrations, platform |
| change_archive | evidence-rollup-d08-d10, playwright-product-smoke (done) |
| 10b_self_audit | done |
| answers_attempts | 0 |
| defaults_applied | false |
| business_goals | ok |
| assembly_verdict | READY_WITH_GAPS |
| `.cursorrules` | done |
| `AGENTS.md` | done |
| `.eslintrc.js` | done (baseline до D01) |
| FACTORY_RUN | full restart from wave A |

## Статус шагов — Greenfield (00–10b)

| Шаг | Файл | Статус | Артефакты |
|-----|------|--------|-----------|
| 00 | bootstrap | done | journal, AGENTS, adapters |
| 01 | analyze | done | 01_analysis, 01_questions |
| 02 | constitution | done | design-notes, AGENTS, DoD |
| 03 | architecture | done | 03_architecture, adr/* |
| 04 | data_api | done | specs/* |
| 05 | security | done | security/* |
| 06 | nfr | done | nfr.md, capacity-notes, nfr-work-items |
| 07 | library | done | 07_module_plan, conflicts, methodology |
| 08 | tooling | done | tooling/*, runtime-plan, smoke, ci.yml |
| 09 | roadmap_prompts | done | D01–D11, packs, tests, d-cut, coverage |
| 10 | assembly | done | START_HERE, feedback, consistency, 01_contract |
| 10b | self_audit | done | 10b_self_audit.md, SELF_AUDIT.json |

## Готовность к коду

- [x] D-prompts (09) полные тела
- [x] Корневые AGENTS + rules
- [x] sp-verify 10b PASS (комплект docs; acceptance/runtime отложены до кода)
- [ ] evidence по D (при разработке)