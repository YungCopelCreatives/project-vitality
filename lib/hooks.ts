"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { TableMap, TableName, Profile, UserGoals, UserPreferences, DailyLog } from "@/lib/types";
import { getCached, insertRow, load, removeRow, subscribe, updateRow } from "@/lib/store";
import { today } from "@/lib/util";
import { DEFAULT_GOALS, DEFAULT_PREFERENCES } from "@/lib/defaults";

export function useTable<T extends TableName>(table: T) {
  const [error, setError] = useState<string | null>(null);
  const rows = useSyncExternalStore(
    useCallback((cb) => subscribe(table, cb), [table]),
    () => getCached(table),
    () => undefined,
  );

  useEffect(() => {
    load(table).catch((e: Error) => setError(e.message));
  }, [table]);

  return {
    rows: (rows ?? EMPTY) as TableMap[T][],
    loading: rows === undefined && !error,
    error,
    insert: (row: Omit<TableMap[T], "id">) => insertRow(table, row),
    update: (id: string, patch: Partial<TableMap[T]>) => updateRow(table, id, patch),
    remove: (id: string) => removeRow(table, id),
    reload: () => load(table, true),
  };
}
const EMPTY: never[] = [];

/** Single-row tables (profile, goals, preferences). Returns the row, or null while none exists yet. */
function useSingle<T extends "profiles" | "user_goals" | "user_preferences">(table: T, defaults: Omit<TableMap[T], "id">) {
  const t = useTable(table);
  const row = (t.rows[0] ?? null) as TableMap[T] | null;
  const save = async (patch: Partial<TableMap[T]>) => {
    if (row) return t.update(row.id, patch);
    return t.insert({ ...defaults, ...patch } as Omit<TableMap[T], "id">);
  };
  return { row, loading: t.loading, error: t.error, save };
}

export function useProfile() {
  const s = useSingle("profiles", {} as Omit<Profile, "id">);
  return { profile: s.row, loading: s.loading, error: s.error, save: s.save };
}

export function useGoals() {
  const s = useSingle("user_goals", DEFAULT_GOALS);
  const goals = s.row ?? ({ id: "", ...DEFAULT_GOALS } as UserGoals);
  return { goals, loading: s.loading, save: s.save };
}

export function usePreferences() {
  const s = useSingle("user_preferences", DEFAULT_PREFERENCES);
  const prefs = s.row ?? ({ id: "", ...DEFAULT_PREFERENCES } as UserPreferences);
  return { prefs, loading: s.loading, save: s.save };
}

export function useDailyLog(date: string = today()) {
  const t = useTable("daily_logs");
  const log = t.rows.find((r) => r.date === date) ?? null;
  const save = async (patch: Partial<DailyLog>) => {
    if (log) return t.update(log.id, patch);
    return t.insert({ date, water_ml: 0, checklist: {}, ...patch });
  };
  return { log, loading: t.loading, save, all: t.rows };
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
