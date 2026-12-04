import { Chart, registerables } from 'chart.js';
import { summarizeSpending } from '../services/analytics.js';
import { state } from '../state/session.js';
import { escapeHTML } from '../utils/html.js';
import { formatMoney } from '../utils/money.js';

Chart.register(...registerables);
const instances = [];
const colors = ['#0d9488', '#2563eb', '#9333ea', '#d97706', '#e11d48', '#64748b', '#16a34a'];

export function renderAnalytics() {
  const summaries = summarizeSpending(state);
  if (!summaries.length)
    return '<p class="my-6 text-sm text-slate-600 dark:text-slate-300">Add expenses to see spending analytics.</p>';
  return (
    '<section class="my-8 space-y-5" aria-label="Spending analytics"><h2 class="text-xl font-bold">Spending analytics</h2>' +
    summaries
      .map(
        ({
          currency,
          categories,
          months,
        }) => `<article class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
    <h3 class="mb-4 text-lg font-semibold">${escapeHTML(currency)}</h3><div class="grid min-w-0 gap-6 md:grid-cols-2">
    <div class="min-w-0"><h4 class="font-medium">By category</h4><div class="relative h-56"><canvas data-chart="categories" data-currency="${escapeHTML(currency)}" aria-hidden="true"></canvas></div><ul class="mt-3 space-y-1 text-sm">${categories.map(([name, cents]) => `<li class="flex justify-between gap-2"><span>${escapeHTML(name)}</span><span>${formatMoney(cents, currency)}</span></li>`).join('')}</ul></div>
    <div class="min-w-0"><h4 class="font-medium">Monthly spending</h4><div class="relative h-56"><canvas data-chart="months" data-currency="${escapeHTML(currency)}" aria-hidden="true"></canvas></div><ul class="mt-3 space-y-1 text-sm">${months.map(([name, cents]) => `<li class="flex justify-between gap-2"><span>${escapeHTML(name)}</span><span>${formatMoney(cents, currency)}</span></li>`).join('')}</ul></div></div></article>`,
      )
      .join('') +
    '</section>'
  );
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
          plugins: { legend: { display: isCategory, labels: { color } } },
          ...(isCategory
            ? {}
            : { scales: { x: { ticks: { color } }, y: { beginAtZero: true, ticks: { color } } } }),
        },
      }),
    );
  }
}
