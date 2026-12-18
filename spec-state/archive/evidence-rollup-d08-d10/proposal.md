# Proposal: evidence-rollup-d08-d10 — Сводные акты D08 и D10

> Статус: proposed  
> Автор: alex@expim.local  
> Дата: 2025-12-18  
> Intake: 20261218-1931-prodolzhay  
> Затрагиваемые домены: [platform]  

## 1. Контекст и проблема

После завершения сплит-шагов **D08a/D08b** и **D10a/D10b** в `progress.md` строки **D08** и **D10** помечены `done`, но файлов `evidence/D08.json` и `evidence/D10.json` нет.  
`sp status` и `sp doctor` показывают **«done без evidence: D08, D10»**; гейт `evidence-sync` не проходит согласованность progress ↔ evidence.

## 2. Предлагаемое решение

Создать **сводные (aggregate) акты** `D08.json` и `D10.json` с `tax_pass: true`, ссылающиеся на дочерние сплиты через `aggregate_of`, без изменения продуктового кода.

## 3. Обоснование и цели

- Восстановить трассируемость VerificationTax для строк progress, не ломая уже принятые акты сплитов.
- Подготовить репозиторий к CI-джобе `evidence-sync` и brownfield change-циклу.

## 4. Затрагиваемые домены и контракты

- Домен `platform`: политика хранения evidence для агрегированных D-строк.

## 5. Риски и обратная совместимость (Backwards Compatibility)

**no impact** на runtime API/UI. Меняются только артефакты Witness Done в `WitnessDone/OUTPUT/evidence/`. Сплиты D08a/b, D10a/b остаются каноническими деталями.

## 6. Что не делаем (Non-goals)

- Не объединяем промпты D08a/b в один D-промпт.
- Не меняем доменную логику FIFO, отчёты или интеграции.
- Не удаляем строки D10a/D08a из progress.

## 7. Альтернативы

- Убрать строки D08/D10 из progress — отклонено: ломает обзор роадмапа (11 шагов).
- Дублировать полный `sp-verify` для D08 — отклонено: избыточно, сплиты уже `tax_pass`.

## 8. Трассировка на требования

- ADDED: **Aggregate evidence для сплит-шагов D08 и D10** (дельта `specs/platform.md`).