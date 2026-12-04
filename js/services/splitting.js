/** Allocate integer cents using an exact split.
 * @param {number} total
 * @param {string[]} participants
 * @param {'equal'|'percentage'|'custom'} [type]
 * @param {Record<string,string|number>} [values]
 * @returns {{id:string,cents:number}[]}
 */
export function calculateShares(total, participants, type = 'equal', values = {}) {
  if (
    !Number.isSafeInteger(total) ||
    total <= 0 ||
    !participants.length ||
    new Set(participants).size !== participants.length
  )
    throw new Error('Invalid split participants or total.');
  if (type === 'equal') {
    return participants.map((id, i) => ({
      id,
      cents: Math.floor(total / participants.length) + (i < total % participants.length ? 1 : 0),
    }));
  }
  if (!['percentage', 'custom'].includes(type)) throw new Error('Unknown split method.');
  const units = participants.map((id) => {
    const text = String(values[id] ?? '').trim();
    if (!/^\d+(\.\d{1,2})?$/.test(text))
      throw new Error('Enter nonnegative split values with up to two decimals.');
    const n = Math.round(Number(text) * 100);
    if (!Number.isSafeInteger(n) || n > (type === 'percentage' ? 10000 : total))
      throw new Error('Split value out of range.');
    return n;
  });
  if (units.reduce((a, b) => a + b, 0) !== (type === 'percentage' ? 10000 : total))
    throw new Error(
      type === 'percentage'
        ? 'Percentages must total 100%.'
        : 'Custom shares must total the expense.',
    );
  if (type === 'custom') return participants.map((id, i) => ({ id, cents: units[i] }));
  const rows = participants.map((id, i) => {
    const product = BigInt(total) * BigInt(units[i]);
    return { id, cents: Number(product / 10000n), remainder: Number(product % 10000n) };
  });
  let remaining = total - rows.reduce((sum, row) => sum + row.cents, 0);
  for (const row of [...rows].sort((a, b) => b.remainder - a.remainder)) {
    if (remaining-- <= 0) break;
    row.cents++;
  }
  return rows.map(({ id, cents }) => ({ id, cents }));
}
