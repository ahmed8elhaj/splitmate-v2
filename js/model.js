export function createState() { return { groups: [], members: [], expenses: [], payments: [] }; }
export function loadState(storage) { const raw = storage.getItem('splitmate-v2'); if (!raw) return createState(); const state = JSON.parse(raw); if (!['groups','members','expenses','payments'].every(k => Array.isArray(state[k]))) throw new Error('Invalid stored data'); return state; }
export function saveState(storage, state) { storage.setItem('splitmate-v2', JSON.stringify(state)); }
export function newId() { return globalThis.crypto.randomUUID(); }
