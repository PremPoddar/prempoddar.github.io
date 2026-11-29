import { MAX_SCALE, MIN_SCALE, type Rect, type View } from './viewport';

export const VIEW_KEY = 'desk-view';
const ABSURD = 1e5;
const INSET = 40;

function showsACard(view: View, cards: Rect[], vw: number, vh: number): boolean {
  return cards.some((c) => {
    const left = c.x * view.scale + view.x;
    const top = c.y * view.scale + view.y;
    const right = left + c.w * view.scale;
    return left + INSET < vw && right > INSET && top + INSET < vh && top < vh;
  });
}

function safeStore(): Storage | null {
  try {
    return sessionStorage;
  } catch {
    return null;
  }
}

export function loadView(
  cards: Rect[],
  vw: number,
  vh: number,
  store: Storage | null = safeStore(),
): View | null {
  if (!store) return null;
  try {
    const raw = store.getItem(VIEW_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<View>;
    if (typeof v.x !== 'number' || typeof v.y !== 'number' || typeof v.scale !== 'number') return null;
    if (![v.x, v.y, v.scale].every(Number.isFinite)) return null;
    if (Math.abs(v.x) > ABSURD || Math.abs(v.y) > ABSURD) return null;
    if (v.scale < MIN_SCALE / 2 || v.scale > MAX_SCALE) return null;
    if (!showsACard(v as View, cards, vw, vh)) return null;
    return { x: v.x, y: v.y, scale: v.scale };
  } catch {
    return null;
  }
}

export function saveView(view: View, store: Storage | null = safeStore()): void {
  if (!store) return;
  try {
    store.setItem(VIEW_KEY, JSON.stringify(view));
  } catch {
    // Quota or private mode; a lost view is not worth an error.
  }
}

export function clearView(store: Storage | null = safeStore()): void {
  if (!store) return;
  try {
    store.removeItem(VIEW_KEY);
  } catch {
    // Nothing to do.
  }
}
