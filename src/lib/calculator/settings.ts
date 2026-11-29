import type { MachineName, Press } from './machine';

const KEY = 'two-button-calculator';

const PRESSES: Record<MachineName, Press[]> = {
  four: ['1', '-', 'exp', 'ln'],
  two: ['1', 'eml'],
};

export type SavedCalc = {
  machine?: MachineName;
  presses?: Press[];
  deg?: boolean;
  expr?: string;
};

function read(): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const v = JSON.parse(raw);
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

// A saved press sequence is only replayed on the machine that produced it, so the
// machine name and every press are checked before any of it is used.
export function loadCalc(): SavedCalc {
  const v = read();
  const out: SavedCalc = {};
  const machine = v.machine === 'two' || v.machine === 'four' ? v.machine : null;
  if (machine) out.machine = machine;
  const allowed = machine ? PRESSES[machine] : null;
  if (allowed && Array.isArray(v.presses)) {
    const presses = v.presses.filter((p): p is Press => allowed.includes(p as Press));
    if (presses.length === v.presses.length) out.presses = presses;
  }
  if (typeof v.deg === 'boolean') out.deg = v.deg;
  if (typeof v.expr === 'string') out.expr = v.expr;
  return out;
}

export function saveCalc(value: SavedCalc): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Private mode or a full quota: the tool still works without remembering.
  }
}
