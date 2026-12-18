# Proposal: release-hygiene

> Статус: accepted  
> Intake: 20261218-2004-prodolzhay  
> Затрагиваемые домены: [platform]  

## 1. Проблема

`sp doctor --strict` ругается на таблицу brownfield в `progress.md` (строки `done` без id Dxx), пустые блоки DEC-001/002, отсутствует `/api/health` для wave/product smoke runbook.

## 2. Решение

Список changes вне D-таблицы; заполнить DEC; эндпоинт health 200 JSON.

## 5. Совместимость

**compatible** — additive API.

## 6. Non-goals

Перепечать всех evidence D01–D11 (code_hash drift).

## 8. Трассировка

ADDED **Health check API** (platform).