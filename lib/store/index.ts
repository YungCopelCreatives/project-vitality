"use client";

import type { TableMap, TableName } from "@/lib/types";
import { localBackend } from "./local";
import { supabaseBackend, supabaseConfigured } from "./supabase";

export interface Backend {
  mode: "device" | "cloud";
  list<T extends TableName>(table: T): Promise<TableMap[T][]>;
  insert<T extends TableName>(table: T, row: Omit<TableMap[T], "id"> & { id?: string }): Promise<TableMap[T]>;
  update<T extends TableName>(table: T, id: string, patch: Partial<TableMap[T]>): Promise<TableMap[T]>;
  remove(table: TableName, id: string): Promise<void>;
  removeAll(): Promise<void>;
  putPhoto(file: Blob, name: string): Promise<string>;
  photoUrl(path: string): Promise<string | null>;
  deletePhoto(path: string): Promise<void>;
}

export const backend: Backend = supabaseConfigured ? supabaseBackend : localBackend;

// ---- tiny cache + pub/sub so every screen stays in sync ----
type Listener = () => void;
const listeners = new Map<TableName, Set<Listener>>();
const cache = new Map<TableName, unknown[]>();
const inflight = new Map<TableName, Promise<unknown[]>>();

export function subscribe(table: TableName, fn: Listener) {
  if (!listeners.has(table)) listeners.set(table, new Set());
  listeners.get(table)!.add(fn);
  return () => listeners.get(table)!.delete(fn);
}

function emit(table: TableName) {
  listeners.get(table)?.forEach((fn) => fn());
}

export function getCached<T extends TableName>(table: T): TableMap[T][] | undefined {
  return cache.get(table) as TableMap[T][] | undefined;
}

export async function load<T extends TableName>(table: T, force = false): Promise<TableMap[T][]> {
  if (!force && cache.has(table)) return cache.get(table) as TableMap[T][];
  if (!force && inflight.has(table)) return inflight.get(table) as Promise<TableMap[T][]>;
  const p = backend.list(table).then((rows) => {
    cache.set(table, rows);
    inflight.delete(table);
    emit(table);
    return rows;
  });
  inflight.set(table, p as Promise<unknown[]>);
  return p;
}

export async function insertRow<T extends TableName>(table: T, row: Omit<TableMap[T], "id"> & { id?: string }) {
  const created = await backend.insert(table, row);
  cache.set(table, [...((cache.get(table) as TableMap[T][]) ?? []), created]);
  emit(table);
  return created;
}

export async function updateRow<T extends TableName>(table: T, id: string, patch: Partial<TableMap[T]>) {
  const updated = await backend.update(table, id, patch);
  cache.set(
    table,
    ((cache.get(table) as TableMap[T][]) ?? []).map((r) => ((r as { id: string }).id === id ? updated : r)),
  );
  emit(table);
  return updated;
}

export async function removeRow(table: TableName, id: string) {
  await backend.remove(table, id);
  cache.set(
    table,
    (cache.get(table) ?? []).filter((r) => (r as { id: string }).id !== id),
  );
  emit(table);
}

export async function wipeEverything() {
  await backend.removeAll();
  const tables = [...cache.keys()];
  cache.clear();
  tables.forEach(emit);
}

export function resetCache() {
  const tables = [...cache.keys()];
  cache.clear();
  tables.forEach(emit);
}
