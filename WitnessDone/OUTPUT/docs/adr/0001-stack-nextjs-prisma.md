# ADR-0001: Стек Next.js + Prisma + PostgreSQL

Дата: 2025-12-17

Статус: принят

## Контекст

ТЗ EXPIM фиксирует TypeScript, Next.js App Router full-stack, PostgreSQL, Prisma. Нужен быстрый прототип с UI и API в одном репозитории.

## Решение

Next.js 14+ с Route Handlers; Prisma ORM; PostgreSQL 15 в Docker; Vitest для домена.

## Рассмотренные альтернативы

- Express + React SPA — больше boilerplate.
- Drizzle вместо Prisma — ТЗ допускает Prisma.
- Отдельный Go API — вне фиксации ТЗ.

## Последствия

Единый деплой; миграции Prisma; strict TS обязателен.