'use client';

import type { ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardPayload } from '@/lib/api/dashboard';

const COLORS = ['#00e5ff', '#ff2bd6', '#c8ff00', '#8b5cf6'];

export function DashboardCharts({ data }: { data: DashboardPayload }) {
  const lineData = data.revenueByDay.map((d) => ({
    date: d.date.slice(5),
    revenue: Number(d.revenue),
  }));
  const expenseData = data.expenseStructure.map((e) => ({
    name: e.type,
    value: Number(e.amount),
  }));
  const topData = data.topProducts.map((p) => ({
    name: p.sku,
    revenue: Number(p.revenue),
  }));
  const mpData = data.marketplaceBreakdown.map((m) => ({
    name: m.marketplace,
    revenue: Number(m.revenue),
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2" data-testid="dashboard-charts">
      <ChartCard title="Выручка по дням">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={lineData}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="date" stroke="#b8b8cc" fontSize={12} />
            <YAxis stroke="#b8b8cc" fontSize={12} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="revenue" name="Выручка" stroke="#00e5ff" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Структура расходов">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={expenseData} dataKey="value" nameKey="name" outerRadius={80} label>
              {expenseData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Топ товаров">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={topData}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="name" stroke="#b8b8cc" fontSize={12} />
            <YAxis stroke="#b8b8cc" fontSize={12} />
            <Tooltip />
            <Bar dataKey="revenue" name="Выручка" fill="#c8ff00" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Маркетплейсы">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={mpData}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="name" stroke="#b8b8cc" fontSize={12} />
            <YAxis stroke="#b8b8cc" fontSize={12} />
            <Tooltip />
            <Bar dataKey="revenue" name="Выручка" fill="#ff2bd6" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-expim border border-expim-border bg-expim-card p-4">
      <h3 className="mb-2 font-display text-sm text-white">{title}</h3>
      {children}
    </div>
  );
}