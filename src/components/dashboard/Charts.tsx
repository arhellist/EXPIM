'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardPayload } from '@/lib/api/dashboard';
import { formatDayMonth, formatRub } from '@/lib/format';
import { useFilters } from '@/components/layout/FiltersProvider';

const EXPENSE_COLORS: Record<string, string> = {
  COMMISSION: '#00e5ff',
  LOGISTICS: '#ff2bd6',
  ADVERTISING: '#c8ff00',
};

const EXPENSE_LABELS: Record<string, string> = {
  COMMISSION: 'Комиссия',
  LOGISTICS: 'Логистика',
  ADVERTISING: 'Реклама',
};

export function DashboardCharts({ data }: { data: DashboardPayload }) {
  const { periodFrom, periodTo } = useFilters();
  const profitMap = new Map(data.profitByDay.map((d) => [d.date, Number(d.profit)]));
  const lineData = data.revenueByDay.map((d) => ({
    date: d.date.slice(8, 10) + '.' + d.date.slice(5, 7),
    revenue: Number(d.revenue),
    profit: profitMap.get(d.date) ?? 0,
  }));

  const expenseTotal = data.expenseStructure.reduce((s, e) => s + Number(e.amount), 0);
  const circumference = 2 * Math.PI * 55;
  let dashOffset = 0;
  const donutSegments = data.expenseStructure.map((e) => {
    const value = Number(e.amount);
    const len = expenseTotal > 0 ? (value / expenseTotal) * circumference : 0;
    const seg = {
      key: e.type,
      color: EXPENSE_COLORS[e.type] ?? '#8b5cf6',
      dasharray: `${len} ${circumference}`,
      dashoffset: -dashOffset,
      label: EXPENSE_LABELS[e.type] ?? e.type,
      value,
    };
    dashOffset += len;
    return seg;
  });

  const maxProfit = Math.max(...data.topProductsByProfit.map((p) => Number(p.netProfit)), 1);
  const maxMpRevenue = Math.max(...data.marketplaceBreakdown.map((m) => Number(m.revenue)), 1);

  return (
    <>
      <div className="grid-2" data-testid="dashboard-charts">
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <div className="card-title">
                <span className="dot-accent" />
                Динамика выручки и прибыли
              </div>
              <div className="card-sub">
                {formatDayMonth(periodFrom)} — {formatDayMonth(periodTo)}
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={lineData}>
              <defs>
                <linearGradient id="gRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00e5ff" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c8ff00" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#c8ff00" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#6c6c85" fontSize={10} tickLine={false} />
              <YAxis stroke="#6c6c85" fontSize={10} tickLine={false} width={40} />
              <Tooltip
                contentStyle={{
                  background: '#14141f',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Выручка"
                stroke="#00e5ff"
                strokeWidth={2.5}
                fill="url(#gRevenue)"
              />
              <Area
                type="monotone"
                dataKey="profit"
                name="Прибыль"
                stroke="#c8ff00"
                strokeWidth={2.5}
                fill="url(#gProfit)"
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="chart-legend-row">
            <span>
              <span className="legend-dot cyan" />
              Выручка
            </span>
            <span>
              <span className="legend-dot lime" />
              Прибыль
            </span>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <div className="card-title">
                <span className="dot-accent dot-orange" />
                Структура расходов
              </div>
              <div className="card-sub">{formatRub(expenseTotal)} всего</div>
            </div>
          </div>
          <div className="donut-wrap">
            <svg width="150" height="150" viewBox="0 0 150 150">
              <circle
                cx="75"
                cy="75"
                r="55"
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="18"
              />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.key}
                  cx="75"
                  cy="75"
                  r="55"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={seg.dasharray}
                  strokeDashoffset={seg.dashoffset}
                  transform="rotate(-90 75 75)"
                  strokeLinecap="round"
                />
              ))}
              <text
                x="75"
                y="72"
                textAnchor="middle"
                fill="#fff"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fontSize="18"
              >
                {Math.round(expenseTotal).toLocaleString('ru-RU')}
              </text>
              <text x="75" y="90" textAnchor="middle" fill="#6c6c85" fontSize="11">
                ₽ всего
              </text>
            </svg>
            <div className="donut-legend">
              {donutSegments.map((seg) => (
                <div key={seg.key} className="legend-item">
                  <span className="legend-swatch" style={{ background: seg.color }} />
                  {seg.label}
                  <span className="val">{formatRub(seg.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-3">
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div className="card-title">
              <span className="dot-accent dot-lime" />
              Топ товаров по прибыли
            </div>
          </div>
          {data.topProductsByProfit.map((p) => {
            const val = Number(p.netProfit);
            const w = maxProfit > 0 ? (val / maxProfit) * 100 : 0;
            return (
              <div key={p.sku} className="progress-row">
                <div className="progress-label">
                  <span>{p.name}</span>
                  <span className="val">{formatRub(val)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill lime" style={{ width: `${w}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div className="card-title">
              <span className="dot-accent dot-magenta" />
              По площадкам
            </div>
          </div>
          {data.marketplaceBreakdown.map((m) => {
            const val = Number(m.revenue);
            const w = maxMpRevenue > 0 ? (val / maxMpRevenue) * 100 : 0;
            const label = m.marketplace === 'OZON' ? 'Ozon' : 'Wildberries';
            return (
              <div key={m.marketplace} className="progress-row">
                <div className="progress-label">
                  <span>{label}</span>
                  <span className="val">{formatRub(val)}</span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${m.marketplace === 'WB' ? 'purple' : ''}`}
                    style={{ width: `${w}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="card inventory-highlight" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <div>
              <div className="card-title">
                <span className="dot-accent dot-purple" />
                Стоимость остатков
              </div>
              <div className="card-sub">по закупочным ценам</div>
            </div>
          </div>
          <div className="inventory-big-value">{formatRub(data.inventorySummary.totalValue)}</div>
          <div className="inventory-meta">
            в {data.inventorySummary.productCount} товарах · {data.inventorySummary.unitCount} шт
          </div>
          {data.inventorySummary.lines.map((line) => (
            <div key={line.name} className="detail-line">
              <span>
                {line.name} · {line.quantity} шт
              </span>
              <span className="v">{formatRub(line.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}