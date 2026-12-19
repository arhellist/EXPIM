# DEC-015 — Таблицы, select, масштаб seed, мгновенная навигация

| Поле | Значение |
|------|----------|
| Дата | 2026-12-19 |
| Intake | 20261219-1712-tablicy-centrovka-vertikalnye-linii-sele |
| Статус | принято |

**Контекст.** Таблицы без сетки; option в select сливается с фоном; мало SKU; клик в nav «зависает» до компиляции маршрута.

**Решение.** CSS `.expim-table` (вертикальные границы, выравнивание); `.select-expim` для option; `seedBulk.ts` → 250 SKU и 1–4 партии на товар; `NavigationProvider` + `SectionLoader` в main по `onPointerDown` без `startTransition`.

**Альтернативы.** SPA без RSC — отклонено (объём).

**Чем подтверждено.** `npm test`, ручной переход по nav.