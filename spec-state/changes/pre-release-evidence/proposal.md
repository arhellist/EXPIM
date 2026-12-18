# Proposal: pre-release-evidence — Зелёный гейт pre_release

> Статус: accepted  
> Intake: 20261218-2320-prodolzhay  
> Затрагиваемые домены: [platform]  

## 1. Проблема

После reseal D01–D11 `sp-verify --gate evidence-sync` зелёный, но **`pre_release` красный**: сводные `D08.json`/`D10.json` помечены `commands_skipped: true`; review D10 устарел; нет `RELEASE-runtime-verify.json`.

## 2. Решение

Поправить печать агрегатов, обновить review D10, прогнать `--gate runtime` по `runtime-plan.json`.

## 5. Совместимость

**no impact** на продуктовый API/UI.

## 6. Non-goals

Перепечать всех D01–D11 без дрейфа digest (уже снято reseal).

## 8. Трассировка

MODIFIED: **Aggregate evidence для сплит-шагов D08 и D10**, **Сводный акт D10 для интеграций**.