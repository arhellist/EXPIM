# Design notes — EXPIM Analytics

> Сгенерировано Witness Done v1.37.0  
> Источник: `INPUT/design/design.html`

## Статус входа

| Поле | Значение |
|------|----------|
| design_input | present |
| Файлы | `INPUT/design/design.html` |

## Токены

```css
:root {
  --color-bg-0: #06060b;
  --color-bg-1: #0b0b14;
  --color-card: rgba(20, 20, 34, 0.55);
  --color-border: rgba(255, 255, 255, 0.08);
  --color-accent-cyan: #00e5ff;
  --color-accent-magenta: #ff2bd6;
  --color-accent-lime: #c8ff00;
  --color-accent-purple: #8b5cf6;
  --color-text-primary: #ffffff;
  --color-text-secondary: #b8b8cc;
  --font-display: 'Space Grotesk', system-ui, sans-serif;
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --radius-md: 18px;
  --radius-sm: 12px;
  --sidebar-width: 260px;
}
```

## Типографика и сетка

- Body 14px Inter; KPI числа — JetBrains Mono крупно.
- Layout: grid sidebar 260px + main; topbar pills для периода и МП.
- Фон: тёмный + ambient grid + blurred orbs (cyan/magenta/purple).

## Компоненты

| Компонент | HTML | Перенос |
|-----------|------|---------|
| KPI card | `.kpi.cyan/magenta/...` | Card + gradient border glow |
| Pill filter | `.pill`, `.pill-cyan` | Toggle group Ozon/WB/все |
| Table | `.table-wrap table` | Sticky header, `.num` right-align |
| Detail panel | `.detail-panel` | Drill-down drawer |
| Integration card | `.integration-card` | Sync buttons |

## Экраны

| data-page | Маршрут | D-срез |
|-----------|---------|--------|
| dashboard | `/` | S5, S8 |
| reports | `/reports` | S5 |
| purchases | `/purchases` | S3 |
| sales | `/sales` | S4 |
| inventory | `/inventory` | S6 |
| integrations | `/integrations` | S7 |

## Gaps / отклонения

- Drill-down: боковая панель по `.detail-panel`, не отдельный route.
- Mobile: sidebar скрыт — hamburger или bottom nav (токены те же).
- Raw payload table на integrations — не в макете; минимальная таблица по ТЗ.
- Графики: Recharts вместо SVG-заглушек, цвета cyan/magenta/lime.

## Запреты

- Не фиолетовый generic SaaS gradient вместо EXPIM palette.
- Не менять бренд EXPIM в sidebar без ADR.