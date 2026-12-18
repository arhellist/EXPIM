# Правила проекта Witness Done для Claude Code

> Сгенерировано `sp rules --sync` из `AGENTS.md`. Правки вносить в `AGENTS.md`, не сюда.
> Claude Code не читает `AGENTS.md`, если существует `CLAUDE.md`, поэтому ниже — ссылка
> на источник и блок протокола входа, который нельзя пропустить.

@AGENTS.md

<!-- SP-ENTRY-PROTOCOL v1 -->
## 0. Протокол входа Witness Done (обязательно)

Любая задача, вопрос или доработка начинается здесь, а не с правки кода.

1. `node WitnessDone/SEED/sp-tools/sp.mjs status --root .` — где стоит проект и что уже сделано.
2. `node WitnessDone/SEED/sp-tools/sp.mjs intake "<запрос дословно>"` — запись входа
   в `journal/intake/<ID>.md` с маршрутом в поле `next:`.
3. Работать строго по `next:`. Не менять код, пока маршрут не назван.
4. Любой выбор, догадка, компромисс или конфликт контрактов → `sp decide "<решение>"`
   **до** кода. Решение попадает в `journal/decisions/` как `DEC-###`.
5. Runtime-код — только по `WitnessDone/OUTPUT/prompts/Dxx_*.md` (greenfield) или по
   `spec-state/changes/<id>/` (brownfield). «Быстро поправить» без пакета запрещено.
6. `done` — только при `tax_pass: true` в `WitnessDone/OUTPUT/evidence/Dxx.json`. Слова «готово»
   без акта не существует.
7. Завершение — `sp close <ID> --ref <change|Dxx|DEC-###>`.

`FACTORY_PATH` = `WitnessDone/`. Журнал: `journal/` в корне проекта.
<!-- /SP-ENTRY-PROTOCOL -->
