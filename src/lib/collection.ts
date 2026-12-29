import { useEffect, useSyncExternalStore } from "react";
import { getSupabase, hasBackend } from "./supabase";

export interface Row {
  id: string;
}

export interface Snapshot<T> {
  status: "loading" | "ready" | "error";
  rows: T[];
  error?: string;
}

interface Options<T> {
  /** Table name in Supabase, and part of the browser storage key. */
  table: string;
  storagePrefix: string;
  seed: T[];
  /** Newest first by this column when reading from Supabase. */
  orderBy?: string;
  /**
   * Render the seed rows into the static HTML so public pages have content
   * before JavaScript runs. Use for catalogue data, not for personal records.
   */
  prerender?: boolean;
}

const toSnake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (s: string) => s.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());

export const rowToDb = (row: object) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [toSnake(k), v]));
export const rowFromDb = <T>(row: object) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [toCamel(k), v])) as T;

/**
 * One table of records behind a single interface with two storage engines:
 * localStorage in demo mode, Supabase when credentials are configured.
 */
export class Collection<T extends Row> {
  private snapshot: Snapshot<T>;
  private readonly serverSnapshot: Snapshot<T>;
  private listeners = new Set<() => void>();
  private started = false;
  private readonly storageKey: string;

  constructor(private options: Options<T>) {
    this.storageKey = `${options.storagePrefix}:${options.table}`;
    this.serverSnapshot =
      options.prerender && !hasBackend
        ? { status: "ready", rows: options.seed }
        : { status: "loading", rows: [] };
    this.snapshot = this.serverSnapshot;
  }

  getSnapshot = () => this.snapshot;
  getServerSnapshot = () => this.serverSnapshot;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (!hasBackend && event.key === this.storageKey) this.publish(this.readLocal());
    };
    window.addEventListener("storage", onStorage);
    return () => {
      this.listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  start() {
    if (this.started) return;
    this.started = true;
    void this.reload();
  }

  async reload(): Promise<void> {
    if (!hasBackend) {
      this.publish(this.readLocal());
      return;
    }
    if (this.snapshot.status === "error") this.emit({ status: "loading", rows: [] });
    try {
      const db = await getSupabase();
      let query = db.from(this.options.table).select("*");
      if (this.options.orderBy) query = query.order(toSnake(this.options.orderBy), { ascending: false });
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      this.publish((data ?? []).map((row) => rowFromDb<T>(row)));
    } catch (cause) {
      this.emit({
        status: "error",
        rows: [],
        error: cause instanceof Error ? cause.message : "The data could not be loaded.",
      });
    }
  }

  /**
   * `silent` skips reading the row back. Visitors may add enquiries, orders and
   * so on, but row level security does not let them read that table.
   */
  async insert(row: T, { silent = false } = {}): Promise<void> {
    if (hasBackend) {
      const db = await getSupabase();
      const { error } = await db.from(this.options.table).insert(rowToDb(row));
      if (error) throw new Error(error.message);
      if (silent) return;
    }
    this.commit([row, ...this.current()]);
  }

  async update(id: string, patch: Partial<T>): Promise<void> {
    if (hasBackend) {
      const db = await getSupabase();
      const { data, error } = await db.from(this.options.table).update(rowToDb(patch)).eq("id", id).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("This record no longer exists, or you do not have access to change it.");
    }
    this.commit(this.current().map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  async remove(id: string): Promise<void> {
    if (hasBackend) {
      const db = await getSupabase();
      const { data, error } = await db.from(this.options.table).delete().eq("id", id).select("id");
      if (error) throw new Error(error.message);
      if (!data?.length) throw new Error("This record no longer exists, or you do not have access to delete it.");
    }
    this.commit(this.current().filter((row) => row.id !== id));
  }

  /** Demo mode only: put the sample records back. */
  resetDemo() {
    if (hasBackend) return;
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // Nothing was stored.
    }
    this.publish(this.options.seed);
  }

  private current(): T[] {
    if (!hasBackend && !this.started) {
      this.started = true;
      this.snapshot = { status: "ready", rows: this.readLocal() };
    }
    return this.snapshot.rows;
  }

  private commit(rows: T[]) {
    if (!hasBackend) {
      try {
        window.localStorage.setItem(this.storageKey, JSON.stringify(rows));
      } catch {
        // Storage is full or blocked: changes last until the tab closes.
      }
    }
    this.publish(rows);
  }

  private readLocal(): T[] {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (raw) return JSON.parse(raw) as T[];
    } catch {
      // Unreadable data falls back to the samples.
    }
    return this.options.seed;
  }

  private publish(rows: T[]) {
    this.emit({ status: "ready", rows });
  }

  private emit(snapshot: Snapshot<T>) {
    this.snapshot = snapshot;
    this.listeners.forEach((notify) => notify());
  }
}

export function useCollection<T extends Row>(collection: Collection<T>): Snapshot<T> {
  const snapshot = useSyncExternalStore(
    collection.subscribe,
    collection.getSnapshot,
    collection.getServerSnapshot,
  );
  useEffect(() => collection.start(), [collection]);
  return snapshot;
}
