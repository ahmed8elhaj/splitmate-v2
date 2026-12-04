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

export function undoChange(current) {
  if (!undoStack.length) throw new Error('Nothing to undo.');
  const next = undoStack.pop();
  redoStack.push(structuredClone(current));
  next.activity = [...(current.activity || []), {id:newId(),action:'Undo',date:new Date().toISOString()}].slice(-100);
  return next;
}

export function redoChange(current) {
  if (!redoStack.length) throw new Error('Nothing to redo.');
  const next = redoStack.pop();
  undoStack.push(structuredClone(current));
  next.activity = [...(current.activity || []), {id:newId(),action:'Redo',date:new Date().toISOString()}].slice(-100);
  return next;
}

export function historyAvailability() {
  return {undo:undoStack.length>0,redo:redoStack.length>0};
}
