export function createState() { return { groups: [], members: [], expenses: [], payments: [] }; }
export function loadState(storage) { const raw = storage.getItem('splitmate-v2'); if (!raw) return createState(); const state = JSON.parse(raw); if (!['groups','members','expenses','payments'].every(k => Array.isArray(state[k]))) throw new Error('Invalid stored data'); return state; }
export function saveState(storage, state) { storage.setItem('splitmate-v2', JSON.stringify(state)); }
export function newId() { return globalThis.crypto.randomUUID(); }
export function toCents(value) { const str = String(value).trim(); if (!/^\d+(\.\d{1,2})?$/.test(str)) throw new Error('Enter a positive amount with at most two decimal places.'); const n = Math.round(Number(str)*100); if (!Number.isSafeInteger(n) || n <= 0 || n > 100000000000) throw new Error('Invalid amount.'); return n; }
export function formatMoney(cents, currency) { return new Intl.NumberFormat('en', {style:'currency',currency}).format(cents/100); }
export function getGroup(state, id) { const group = state.groups.find(g => g.id === id); if (!group) throw new Error('Group not found.'); return group; }
export function requireActiveGroup(state,id) { const group = getGroup(state,id); if (group.closed) throw new Error('Reopen this group before editing.'); return group; }
export function createGroup(state, data) { const name = String(data.name ?? '').trim(); if (!name || !data.date || !['MAD','EUR','USD','GBP'].includes(data.currency)) throw new Error('Name, date and currency are required.'); const group = {id:newId(),name,description:String(data.description ?? '').trim(),currency:data.currency,date:data.date,closed:false}; state.groups.push(group); return group; }
