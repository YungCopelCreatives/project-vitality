"use client";

import type { TableName } from "./types";
import { load } from "./store";

function cell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "object" ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCSV(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].filter((c) => c !== "user_id");
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}

export function download(name: string, content: string, type = "text/csv") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const EXPORT_TABLES: { table: TableName; label: string; sensitive?: boolean }[] = [
  { table: "profiles", label: "Profile" },
  { table: "user_goals", label: "Goals" },
  { table: "weight_entries", label: "Weight" },
  { table: "body_measurements", label: "Measurements" },
  { table: "meal_entries", label: "Food log" },
  { table: "food_database", label: "Custom foods" },
  { table: "meals", label: "Saved meals" },
  { table: "workouts", label: "Workout plans" },
  { table: "workout_sessions", label: "Workout sessions" },
  { table: "workout_sets", label: "Workout sets" },
  { table: "activity_entries", label: "Activity" },
  { table: "sleep_entries", label: "Sleep and recovery" },
  { table: "daily_logs", label: "Daily checklist and water" },
  { table: "lab_results", label: "Lab journal" },
  { table: "progress_photos", label: "Photo index (no images)" },
  { table: "wellness_entries", label: "Men's performance check-ins", sensitive: true },
  { table: "pelvic_floor_sessions", label: "Pelvic-floor sessions", sensitive: true },
];

/** One JSON file with everything (portable backup, POPIA data access). */
export async function exportAll(includeSensitive: boolean) {
  const out: Record<string, unknown> = { exported_at: new Date().toISOString(), app: "Project Vitality" };
  for (const t of EXPORT_TABLES) {
    if (t.sensitive && !includeSensitive) continue;
    out[t.table] = await load(t.table, true);
  }
  download(`vitality-export-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(out, null, 2), "application/json");
}

export async function exportTableCSV(table: TableName) {
  const rows = (await load(table, true)) as unknown as Record<string, unknown>[];
  download(`vitality-${table}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows) || "no data");
}
