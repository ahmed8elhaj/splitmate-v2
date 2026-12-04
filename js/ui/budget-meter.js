/** Display a semantic budget meter with clear warning and exceeded states. */
export function budgetMeter(ratio, status) {
  const percent = Math.max(0, Math.round(ratio * 100));
  const fill =
    status === 'exceeded' ? 'bg-rose-600' : status === 'warning' ? 'bg-amber-500' : 'bg-teal-600';
  return `<div role="progressbar" aria-label="Budget usage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, percent)}" aria-valuetext="${percent}% of budget used" class="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"><span aria-hidden="true" class="block h-full rounded-full ${fill}" style="width:${Math.min(100, percent)}%"></span></div>`;
}
