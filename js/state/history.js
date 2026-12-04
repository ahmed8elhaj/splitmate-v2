import { newId } from '../utils/id.js';

const undoStack = [];
const redoStack = [];

/** Append a bounded, persistent audit entry and keep undo snapshots in memory. */
export function recordChange(previous, next, action) {
  undoStack.push(structuredClone(previous));
  if (undoStack.length > 20) undoStack.shift();
  redoStack.length = 0;
  next.activity = [...(previous.activity || []), { id:newId(), action, date:new Date().toISOString() }].slice(-100);
}
