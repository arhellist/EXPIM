# Вопросы по ТЗ (шаг 01)

> Сгенерировано Witness Done v1.37.0  
> Ответы проактивно в `INPUT/ANSWERS.md` — критичных блокеров нет.

## Business

**Q: Цель бизнеса и KPI v1 измеримы?**  
Зачем: без этого нельзя нарезать P0.  
Default: internal analytics, оракулы seed.  
**Статус:** закрыто в ANSWERS.

**Q: GTM/SEO нужны?**  
Зачем: SSR/лендинг.  
Default: нет.  
**Статус:** закрыто — OUT OF SCOPE.

## Product

**Q: Роли пользователей?**  
Default: один internal пользователь без RBAC.  
**Статус:** закрыто в ANSWERS.

## Tech

**Q: Стек зафиксирован?**  
Default: Next.js 14+, Prisma, PostgreSQL 15+.  
**Статус:** закрыто в TECH_SPEC §3.

**Q: Профиль WD?**  
Default: custom.  
**Статус:** закрыто.

## Security

**Q: Auth модель?**  
Зачем: шаг 05.  
Default: опциональный X-Internal-Token; dev без auth.  
**Статус:** закрыто в TECH_SPEC §8.

## NFR

**Q: p95 дашборда?**  
Default: <2 с на seed локально.  
**Статус:** закрыто.

## Ops

**Q: Хостинг prod?**  
Default: не требуется для приёмки EXPIM.  
**Статус:** закрыто.

## Открытые некритичные (defaults на 04)

**Q: Даты occurredAt расходов в seed?**  
Зачем: фильтр по периоду.  
**Default:** дата продажи того же МП и товара (2025-12-05 Ozon A+B expenses on respective sales).

**Q: Показывать raw payloads в UI integrations?**  
**Default:** да, минимальная таблица (id, marketplace, status, receivedAt); макет не детализирует — по TECH_SPEC §6.