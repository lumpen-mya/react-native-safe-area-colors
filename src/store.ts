import type { BarStyle } from './color';

export type SafeAreaColorsValue = {
  /** Color of the status bar area (top inset). `undefined` = not set here. */
  top?: string;
  /** Color of the bottom inset (iOS home indicator, Android navigation bar). `undefined` = not set here. */
  bottom?: string;
  /** Status bar icon style. Omit to pick automatically from `top`. */
  barStyle?: BarStyle;
};

type Entry = { id: number; value: SafeAreaColorsValue; enabled: boolean };

export type SafeAreaColorsStore = {
  set(id: number, value: SafeAreaColorsValue, enabled: boolean): void;
  remove(id: number): void;
  getSnapshot(): SafeAreaColorsValue;
  subscribe(listener: () => void): () => void;
  nextId(): number;
};

/**
 * Keeps the values registered by mounted screens.
 * Enabled entries are layered in activation order: the most recently enabled one wins per field,
 * fields it leaves `undefined` fall through to earlier entries.
 */
export function createSafeAreaColorsStore(): SafeAreaColorsStore {
  let entries: Entry[] = [];
  let snapshot: SafeAreaColorsValue = {};
  let counter = 0;
  const listeners = new Set<() => void>();

  const recompute = () => {
    const next: SafeAreaColorsValue = {};
    for (const e of entries) {
      if (!e.enabled) continue;
      if (e.value.top !== undefined) next.top = e.value.top;
      if (e.value.bottom !== undefined) next.bottom = e.value.bottom;
      if (e.value.barStyle !== undefined) next.barStyle = e.value.barStyle;
    }
    if (next.top === snapshot.top && next.bottom === snapshot.bottom && next.barStyle === snapshot.barStyle) return;
    snapshot = next;
    listeners.forEach((l) => l());
  };

  return {
    set(id, value, enabled) {
      const i = entries.findIndex((e) => e.id === id);
      if (i === -1) {
        entries = [...entries, { id, value, enabled }];
      } else if (enabled && !entries[i].enabled) {
        // Re-enabled (e.g. screen focused again): move to the top so it wins.
        entries = [...entries.slice(0, i), ...entries.slice(i + 1), { id, value, enabled }];
      } else {
        entries = entries.map((e) => (e.id === id ? { id, value, enabled } : e));
      }
      recompute();
    },
    remove(id) {
      entries = entries.filter((e) => e.id !== id);
      recompute();
    },
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    nextId: () => ++counter,
  };
}
