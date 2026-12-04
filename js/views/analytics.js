import { Chart, registerables } from 'chart.js';
import { summarizeSpending } from '../services/analytics.js';
import { state } from '../state/session.js';
import { escapeHTML } from '../utils/html.js';
import { formatMoney } from '../utils/money.js';
import { panel } from '../config/constants.js';
import { empty, option } from '../ui/components.js';

Chart.register(...registerables);
const instances = [];
let currencyChoice = '';
const colors = ['#8b5cf6', '#2dd4bf', '#60a5fa', '#f59e0b', '#f472b6', '#94a3b8', '#a78bfa'];

/** Choose one currency without mixing financial amounts. */
export function selectedSpending(summaries) {
  return summaries.find((s) => s.currency === currencyChoice) || summaries[0];
}

export function renderAnalytics() {
  const summaries = summarizeSpending(state);
  const data = selectedSpending(summaries);
  if (!data)
    return `<section class="${panel}"><h2 class="text-base font-semibold">Spending over time</h2><div class="mt-4">${empty('No spending yet', 'Add expenses to see your spending trend.')}</div></section>`;
  const { currency, months, categories } = data;
  const total = categories.reduce((sum, row) => sum + row[1], 0);
  return `<section class="${panel}" aria-label="Spending analytics"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-base font-semibold tracking-tight">Spending over time</h2><p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Monthly expenses · ${escapeHTML(currency)}</p></div><label class="text-xs text-slate-600 dark:text-slate-300">Currency <select id="analytics-currency" aria-label="Analytics currency" class="ms-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium dark:border-[#343b50] dark:bg-[#171c2b]">${summaries.map((s) => option(s.currency, s.currency, currency)).join('')}</select></label></div>
  <div class="relative mt-3 h-44 lg:h-[148px] 2xl:h-48"><canvas data-chart="months" data-currency="${escapeHTML(currency)}" aria-hidden="true"></canvas></div>
  <details class="mt-2 border-t border-slate-200 pt-2 dark:border-[#292f42]"><summary class="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-300">Monthly totals and category breakdown</summary><ul class="mt-3 grid grid-cols-2 gap-2 text-xs">${months.map(([month, cents]) => `<li class="rounded-lg bg-slate-100 p-2 dark:bg-[#111522]"><span class="block text-slate-500 dark:text-slate-400">${escapeHTML(month)}</span><strong class="mt-1 block">${formatMoney(cents, currency)}</strong></li>`).join('')}</ul><div class="mt-4 grid items-center gap-4 sm:grid-cols-[130px_minmax(0,1fr)]"><div class="relative mx-auto h-32 w-32"><canvas data-chart="categories" data-currency="${escapeHTML(currency)}" aria-hidden="true"></canvas></div><ul class="space-y-2 text-xs">${categories.map(([name, cents], i) => `<li class="flex items-center gap-2"><span class="h-2 w-2 shrink-0 rounded-full" style="background:${colors[i % colors.length]}"></span><span class="min-w-0 flex-1 truncate">${escapeHTML(name)}</span><span class="text-slate-500 dark:text-slate-400">${Math.round((cents / total) * 100)}%</span><strong>${formatMoney(cents, currency)}</strong></li>`).join('')}</ul></div></details></section>`;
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
        type: isCategory ? 'doughnut' : 'line',
        data: {
          labels: series.map((row) => row[0]),
          datasets: [
            {
              label: data.currency,
              borderWidth: isCategory ? 0 : 2,
              borderColor: dark ? '#a78bfa' : '#7c3aed',
              pointBackgroundColor: dark ? '#a78bfa' : '#7c3aed',
              pointRadius: 3,
              tension: 0.32,
              fill: !isCategory,
              data: series.map((row) => row[1] / 100),
              backgroundColor: isCategory
                ? series.map((_, i) => colors[i % colors.length])
                : 'rgba(139,92,246,.16)',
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

/** Change the displayed currency. */
export function setAnalyticsCurrency(currency) {
  currencyChoice = currency;
}
