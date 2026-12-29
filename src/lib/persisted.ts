import { useSyncExternalStore } from "react";

/**
 * A small value kept in localStorage and shared between components and tabs.
 * Falls back to memory when storage is blocked (private windows, strict settings).
 */
export class Persisted<T> {
  private value: T;
  private loaded = false;
  private listeners = new Set<() => void>();

  constructor(
    private key: string,
    private initial: T,
  ) {
    this.value = initial;
  }

  private read() {
    if (this.loaded || typeof window === "undefined") return;
    this.loaded = true;
    try {
      const raw = window.localStorage.getItem(this.key);
      if (raw) this.value = JSON.parse(raw) as T;
    } catch {
      this.value = this.initial;
    }
  }

  get = (): T => {
    this.read();
    return this.value;
  };

  set = (next: T | ((previous: T) => T)) => {
    const previous = this.get();
    this.value = typeof next === "function" ? (next as (p: T) => T)(previous) : next;
    try {
      window.localStorage.setItem(this.key, JSON.stringify(this.value));
    } catch {
      // Storage is full or blocked: the value still works until the tab closes.
    }
    this.listeners.forEach((notify) => notify());
  };

  reset = () => this.set(this.initial);

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== this.key) return;
      this.loaded = false;
      this.value = this.initial;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      this.listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  getInitial = () => this.initial;
}

export function usePersisted<T>(store: Persisted<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getInitial);
}

/** Toggle an id in a persisted list, e.g. favourites. Returns true when added. */
export function toggleId(store: Persisted<string[]>, id: string): boolean {
  const adding = !store.get().includes(id);
  store.set((ids) => (adding ? [...ids, id] : ids.filter((x) => x !== id)));
  return adding;
}
