import { MAX_UNDO_STACK } from "@/features/pages/lib/constants";
import type { DocumentState } from "@/features/pages/lib/history/document-reducer";

export type HistoryState = {
  past: DocumentState[];
  present: DocumentState;
  future: DocumentState[];
};

export function createHistoryState(present: DocumentState): HistoryState {
  return { past: [], present, future: [] };
}

export function pushHistory(
  history: HistoryState,
  next: DocumentState,
): HistoryState {
  if (JSON.stringify(history.present) === JSON.stringify(next)) {
    return history;
  }
  const past = [...history.past, history.present].slice(-MAX_UNDO_STACK);
  return { past, present: next, future: [] };
}

export function undoHistory(history: HistoryState): HistoryState {
  if (history.past.length === 0) return history;
  const previous = history.past[history.past.length - 1];
  const past = history.past.slice(0, -1);
  return {
    past,
    present: previous,
    future: [history.present, ...history.future],
  };
}

export function redoHistory(history: HistoryState): HistoryState {
  if (history.future.length === 0) return history;
  const next = history.future[0];
  const future = history.future.slice(1);
  return {
    past: [...history.past, history.present],
    present: next,
    future,
  };
}

export function canUndo(history: HistoryState): boolean {
  return history.past.length > 0;
}

export function canRedo(history: HistoryState): boolean {
  return history.future.length > 0;
}
