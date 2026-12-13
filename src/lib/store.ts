import { useCallback, useSyncExternalStore } from 'react';

// shortcut: all data lives in this browser's localStorage (~5 MB). Swap this module for an API client
// (e.g. Supabase) when multiple users or devices need to share data.

const PREFIX = 'tristone:';
const cache = new Map<string, unknown[]>();
const listeners = new Set<() => void>();

export class StorageFullError extends Error {
  constructor() {
    super('Browser storage is full. Remove some photos or files and try again.');
  }
}

function load<T>(key: string, seed: T[]): T[] {
  if (!cache.has(key)) {
    let value: T[] = seed;
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw) value = JSON.parse(raw) as T[];
      else localStorage.setItem(PREFIX + key, JSON.stringify(seed));
    } catch {
      // corrupt or unavailable storage: fall back to the seed rather than crash
    }
    cache.set(key, value);
  }
  return cache.get(key) as T[];
}

/** Persist first, then publish; throws StorageFullError so callers never lose data silently. */
function save<T>(key: string, next: T[]) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(next));
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)) throw new StorageFullError();
    throw e;
  }
  cache.set(key, next);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const newId = () => crypto.randomUUID();

export function useCollection<T extends { id: string }>(key: string, seed: T[] = []) {
  const items = useSyncExternalStore(subscribe, () => load<T>(key, seed));

  const add = useCallback(
    (item: Omit<T, 'id'>) => {
      const created = { ...item, id: newId() } as T;
      save(key, [created, ...load<T>(key, seed)]);
      return created;
    },
    [key, seed],
  );
  const update = useCallback(
    (id: string, patch: Partial<T>) => save(key, load<T>(key, seed).map((x) => (x.id === id ? { ...x, ...patch } : x))),
    [key, seed],
  );
  const remove = useCallback(
    (pred: (x: T) => boolean) => save(key, load<T>(key, seed).filter((x) => !pred(x))),
    [key, seed],
  );

  return { items, add, update, remove };
}

/**
 * Replace stored collections all-or-nothing. With `data`, only the sections it contains are written
 * (others are kept); without it, every key is cleared so seeds load again (reset).
 */
export function replaceAll(keys: readonly string[], data?: Record<string, unknown[]>) {
  const before = Object.fromEntries(keys.map((k) => [k, localStorage.getItem(PREFIX + k)]));
  try {
    for (const k of keys) {
      if (!data) localStorage.removeItem(PREFIX + k);
      else if (data[k]) localStorage.setItem(PREFIX + k, JSON.stringify(data[k]));
    }
  } catch (e) {
    for (const k of keys) {
      if (before[k] === null) localStorage.removeItem(PREFIX + k);
      else localStorage.setItem(PREFIX + k, before[k] as string);
    }
    throw e instanceof DOMException && e.name === 'QuotaExceededError' ? new StorageFullError() : e;
  } finally {
    keys.forEach((k) => cache.delete(k));
    listeners.forEach((l) => l());
  }
}

export function snapshot(keys: readonly string[]) {
  return Object.fromEntries(keys.map((k) => [k, JSON.parse(localStorage.getItem(PREFIX + k) ?? '[]')]));
}
