import { Chart, registerables } from 'chart.js';
import { summarizeSpending } from '../services/analytics.js';
import { state } from '../state/session.js';
import { escapeHTML } from '../utils/html.js';
import { formatMoney } from '../utils/money.js';

Chart.register(...registerables);
const instances = [];
const colors = ['#0d9488', '#334155', '#7c3aed', '#d97706', '#e11d48', '#64748b', '#2563eb'];

export function renderAnalytics() {
  const summaries = summarizeSpending(state);
  if (!summaries.length) return '';
  return `<section class="my-8 space-y-4" aria-label="Spending analytics"><div><h2 class="text-lg font-bold tracking-tight">Spending analytics</h2><p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Compare categories and monthly activity in each currency.</p></div>${summaries
    .map(
      (
        { currency, categories, months },
        index,
      ) => `<details class="group rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" ${index === 0 ? 'open' : ''}><summary class="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5"><span class="flex items-center gap-3"><span class="rounded-lg bg-teal-50 px-2.5 py-2 text-xs font-bold text-teal-800 dark:bg-teal-950 dark:text-teal-200">${escapeHTML(currency)}</span><span><span class="block text-sm font-semibold">Spending breakdown</span><span class="block text-xs text-slate-500 dark:text-slate-400">${formatMoney(
        categories.reduce((sum, row) => sum + row[1], 0),
        currency,
      )}</span></span></span><span aria-hidden="true" class="text-slate-500 group-open:rotate-180">⌄</span></summary><div class="grid min-w-0 gap-6 border-t border-slate-100 p-4 dark:border-slate-800 lg:grid-cols-[1fr_1.3fr] sm:p-5">
  <div class="min-w-0"><h3 class="text-sm font-semibold">By category</h3><div class="relative mx-auto mt-3 h-40 max-w-[210px]"><canvas data-chart="categories" data-currency="${escapeHTML(currency)}" aria-hidden="true"></canvas></div><ul class="mt-4 space-y-2 text-xs">${categories.map(([name, cents], i) => `<li class="flex items-center justify-between gap-2"><span class="flex min-w-0 items-center gap-2"><span class="h-2 w-2 shrink-0 rounded-full" style="background:${colors[i % colors.length]}"></span><span class="truncate">${escapeHTML(name)}</span></span><span class="shrink-0 font-medium tabular-nums">${formatMoney(cents, currency)}</span></li>`).join('')}</ul></div>
  <div class="min-w-0"><h3 class="text-sm font-semibold">Monthly spending</h3><div class="relative mt-4 h-52"><canvas data-chart="months" data-currency="${escapeHTML(currency)}" aria-hidden="true"></canvas></div><ul class="mt-4 grid grid-cols-2 gap-2 text-xs">${months.map(([name, cents]) => `<li class="rounded-lg bg-slate-50 p-2 dark:bg-slate-800"><span class="block text-slate-500 dark:text-slate-300">${escapeHTML(name)}</span><span class="mt-1 block font-medium tabular-nums">${formatMoney(cents, currency)}</span></li>`).join('')}</ul></div></div></details>`,
    )
    .join('')}</section>`;
}

export function destroyCharts() {
  for (const chart of instances) chart.destroy();
  instances.length = 0;
}

export function mountCharts() {
  const summaries = summarizeSpending(state);
  for (const canvas of document.querySelectorAll('canvas[data-chart]')) {
    const data = summaries.find((item) => item.currency === canvas.dataset.currency);
    if (!data) continue;
    const series = data[canvas.dataset.chart];
    const isCategory = canvas.dataset.chart === 'categories';
    const dark = document.documentElement.classList.contains('dark');
    const color = dark ? '#cbd5e1' : '#475569';
    instances.push(
      new Chart(canvas, {
        type: isCategory ? 'doughnut' : 'bar',
        data: {
          labels: series.map((row) => row[0]),
          datasets: [
            {
              label: data.currency,
              borderRadius: isCategory ? 0 : 5,
              borderWidth: 0,
              maxBarThickness: 48,
              data: series.map((row) => row[1] / 100),
              backgroundColor: isCategory
                ? series.map((_, i) => colors[i % colors.length])
                : '#0d9488',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          color,
          plugins: { legend: { display: false } },
          ...(isCategory ? { cutout: '72%' } : {}),
          ...(isCategory
            ? {}
            : {
                scales: {
                  x: { ticks: { color }, grid: { display: false } },
                  y: {
                    beginAtZero: true,
                    ticks: { color, maxTicksLimit: 5 },
                    grid: { color: dark ? '#334155' : '#e2e8f0' },
                  },
                },
              }),
        },
      }),
    );
  }
}
