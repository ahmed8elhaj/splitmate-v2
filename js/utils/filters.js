export function filterGroups(groups, { query = '', status = 'all', sort = 'recent' } = {}) {
  return groups
    .filter(
      (g) =>
        g.name.toLowerCase().includes(query.toLowerCase()) &&
        (status === 'all' || (status === 'closed') === g.closed),
    )
    .sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) : b.date.localeCompare(a.date),
    );
}

export function filterExpenses(
  expenses,
  { query = '', category = '', payer = '', sort = 'recent' } = {},
) {
  return expenses
    .filter(
      (e) =>
        e.title.toLowerCase().includes(query.toLowerCase()) &&
        (!category || e.category === category) &&
        (!payer || e.paidBy === payer),
    )
    .sort((a, b) =>
      sort === 'highest'
        ? b.cents - a.cents
        : sort === 'lowest'
          ? a.cents - b.cents
          : sort === 'oldest'
            ? a.date.localeCompare(b.date)
            : b.date.localeCompare(a.date),
    );
}
