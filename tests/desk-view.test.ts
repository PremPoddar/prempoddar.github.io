import { describe, it, expect } from 'vitest';
import { loadView, saveView, clearView, VIEW_KEY } from '../src/lib/canvas/persist';
import type { Rect } from '../src/lib/canvas/viewport';

function memoryStorage(space = 1e6): Storage {
  const data = new Map<string, string>();
  return {
    length: 0,
    clear: () => data.clear(),
    getItem: (k: string) => data.get(k) ?? null,
    key: () => null,
    removeItem: (k: string) => data.delete(k),
    setItem: (k: string, v: string) => {
      if (v.length > space) throw new Error('quota');
      data.set(k, v);
    },
    get size() {
      return data.size;
    },
  } as unknown as Storage;
}

const cards: Rect[] = [
  { x: 690, y: 100, w: 520, h: 300 },
  { x: 30, y: 90, w: 290, h: 280 },
];
const vw = 1440;
const vh = 900;

describe('desk view persistence', () => {
  it('round trips a view for the same tab', () => {
    const store = memoryStorage();
    saveView({ x: 210, y: 60, scale: 0.7 }, store);
    expect(loadView(cards, vw, vh, store)).toEqual({ x: 210, y: 60, scale: 0.7 });
    clearView(store);
    expect(loadView(cards, vw, vh, store)).toBeNull();
  });

  it('ignores corrupt JSON and missing fields', () => {
    const store = memoryStorage();
    store.setItem(VIEW_KEY, 'not json');
    expect(loadView(cards, vw, vh, store)).toBeNull();
    store.setItem(VIEW_KEY, '{"x":1}');
    expect(loadView(cards, vw, vh, store)).toBeNull();
    store.setItem(VIEW_KEY, '{"x":"1","y":2,"scale":1}');
    expect(loadView(cards, vw, vh, store)).toBeNull();
  });

  it('ignores an impossible zoom', () => {
    const store = memoryStorage();
    store.setItem(VIEW_KEY, JSON.stringify({ x: 0, y: 0, scale: 0 }));
    expect(loadView(cards, vw, vh, store)).toBeNull();
    store.setItem(VIEW_KEY, JSON.stringify({ x: 0, y: 0, scale: 9 }));
    expect(loadView(cards, vw, vh, store)).toBeNull();
    store.setItem(VIEW_KEY, JSON.stringify({ x: 0, y: 0, scale: NaN }));
    expect(loadView(cards, vw, vh, store)).toBeNull();
  });

  it('drops a view that shows no card, so the page cannot open blank', () => {
    const store = memoryStorage();
    // Valid numbers, but the desk is far off screen.
    store.setItem(VIEW_KEY, JSON.stringify({ x: -90000, y: 0, scale: 1 }));
    expect(loadView(cards, vw, vh, store)).toBeNull();
  });

  it('keeps a view that shows part of one card', () => {
    const store = memoryStorage();
    store.setItem(VIEW_KEY, JSON.stringify({ x: -900, y: -100, scale: 1 }));
    expect(loadView(cards, vw, vh, store)).toBeTruthy();
  });

  it('never throws when storage is blocked or full', () => {
    const blocked = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
      removeItem() {
        throw new Error('blocked');
      },
    } as unknown as Storage;
    expect(loadView(cards, vw, vh, blocked)).toBeNull();
    expect(() => saveView({ x: 0, y: 0, scale: 1 }, blocked)).not.toThrow();
    expect(() => clearView(blocked)).not.toThrow();

    const full = memoryStorage(10);
    expect(() => saveView({ x: 0, y: 0, scale: 1 }, full)).not.toThrow();
  });
});
