"use client";

import type { Backend } from "./index";
import type { TableMap, TableName } from "@/lib/types";
import { uid } from "@/lib/util";

// Device mode: rows live in localStorage, photos in IndexedDB. Nothing leaves the browser.
const PREFIX = "vitality:";

function read<T>(table: TableName): T[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(PREFIX + table) ?? "[]") as T[];
  } catch {
    return [];
  }
}

function write(table: TableName, rows: unknown[]) {
  localStorage.setItem(PREFIX + table, JSON.stringify(rows));
}

function idb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("vitality-photos", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("photos");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbDo<R>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<R>): Promise<R> {
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    const req = fn(tx.objectStore("photos"));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const urlCache = new Map<string, string>();

export const localBackend: Backend = {
  mode: "device",
  async list<T extends TableName>(table: T) {
    return read<TableMap[T]>(table);
  },
  async insert<T extends TableName>(table: T, row: Omit<TableMap[T], "id"> & { id?: string }) {
    const full = { ...row, id: row.id ?? uid(), created_at: new Date().toISOString() } as TableMap[T];
    write(table, [...read(table), full]);
    return full;
  },
  async update<T extends TableName>(table: T, id: string, patch: Partial<TableMap[T]>) {
    let updated: TableMap[T] | undefined;
    const rows = read<TableMap[T]>(table).map((r) => {
      if ((r as { id: string }).id !== id) return r;
      updated = { ...r, ...patch };
      return updated;
    });
    if (!updated) throw new Error("Record not found");
    write(table, rows);
    return updated;
  },
  async remove(table, id) {
    write(
      table,
      read<{ id: string }>(table).filter((r) => r.id !== id),
    );
  },
  async removeAll() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
    await idbDo("readwrite", (s) => s.clear());
  },
  async putPhoto(file, name) {
    const key = `${Date.now()}-${name}`;
    await idbDo("readwrite", (s) => s.put(file, key));
    return key;
  },
  async photoUrl(path) {
    if (urlCache.has(path)) return urlCache.get(path)!;
    const blob = await idbDo<Blob | undefined>("readonly", (s) => s.get(path) as IDBRequest<Blob | undefined>);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    urlCache.set(path, url);
    return url;
  },
  async deletePhoto(path) {
    await idbDo("readwrite", (s) => s.delete(path));
    urlCache.delete(path);
  },
};
