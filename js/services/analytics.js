export function summarizeSpending(state) {
  const groups = new Map(state.groups.map((group) => [group.id, group.currency]));
  const result = new Map();
  for (const expense of state.expenses) {
    const currency = groups.get(expense.groupId);
    if (!currency) continue;
    if (!result.has(currency)) result.set(currency, { categories: new Map(), months: new Map() });
    const { categories, months } = result.get(currency);
    const month = expense.date.slice(0, 7);
    categories.set(expense.category, (categories.get(expense.category) || 0) + expense.cents);
    months.set(month, (months.get(month) || 0) + expense.cents);
  }
  return Array.from(result, ([currency, data]) => ({
    currency,
    categories: [...data.categories].sort((a, b) => b[1] - a[1]),
    months: [...data.months].sort((a, b) => a[0].localeCompare(b[0])),
  }));
}
