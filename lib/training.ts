import type { Exercise, WorkoutSession, WorkoutSet } from "./types";
import { estimated1RM } from "./calc";

export function parseRepRange(reps: string): { lo: number; hi: number } | null {
  const m = reps.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (m) return { lo: Number(m[1]), hi: Number(m[2]) };
  const one = reps.match(/^(\d+)/);
  return one ? { lo: Number(one[1]), hi: Number(one[1]) } : null;
}

export function isTimed(e: Exercise) {
  return e.pattern === "cardio" || /\bs\b|min|m$|\/ side|30–40 m/.test(e.default_reps);
}

/** Sets from the most recent completed session that included this exercise. */
export function lastPerformance(exerciseId: string, sets: WorkoutSet[], sessions: WorkoutSession[], excludeSession?: string) {
  const ok = new Map(sessions.filter((s) => s.status === "completed" && s.id !== excludeSession).map((s) => [s.id, s]));
  const rows = sets.filter((s) => s.exercise_id === exerciseId && ok.has(s.session_id));
  if (!rows.length) return null;
  const latestSession = rows.reduce((a, b) => (ok.get(a.session_id)!.started_at > ok.get(b.session_id)!.started_at ? a : b)).session_id;
  const list = rows.filter((r) => r.session_id === latestSession).sort((a, b) => a.set_index - b.set_index);
  return { session: ok.get(latestSession)!, sets: list };
}

/**
 * Progressive overload suggestion. Increase load only if every set was completed at the top of the rep range,
 * effort wasn't maximal, and no pain or poor recovery was reported. Otherwise repeat the load.
 */
export function suggestLoad(e: Exercise, plannedReps: string, last: ReturnType<typeof lastPerformance>): { weight: number | null; reason: string } {
  if (!last || !last.sets.length) return { weight: null, reason: "First time: choose a weight you could lift 2–3 more reps with." };
  const range = parseRepRange(plannedReps);
  const top = Math.max(...last.sets.map((s) => s.weight_kg));
  if (last.session.pain_reported) return { weight: top, reason: "You reported pain last time, so the weight isn't increased. Reduce it if anything hurts." };
  if (last.session.recovery_rating !== null && last.session.recovery_rating <= 2) return { weight: top, reason: "Recovery was poor last time, so repeat the load." };
  const allDone = last.sets.every((s) => s.completed);
  const hitTop = range ? last.sets.every((s) => s.reps >= range.hi) : false;
  const tooHard = last.sets.some((s) => (s.rpe ?? 0) >= 9.5);
  if (allDone && hitTop && !tooHard && top > 0) {
    const lower = ["squat", "hinge", "lunge", "carry"].includes(e.pattern);
    const inc = lower ? 5 : 2.5;
    return { weight: top + inc, reason: `You hit ${range!.hi} reps on every set, so try +${inc} kg.` };
  }
  if (!allDone) return { weight: top, reason: "Not all sets were completed last time, so repeat the weight." };
  return { weight: top, reason: "Same weight. Aim for one more rep per set." };
}

export function personalRecords(sets: WorkoutSet[]) {
  const best = new Map<string, { e1rm: number; weight: number; reps: number; date: string }>();
  for (const s of sets) {
    if (!s.completed || s.weight_kg <= 0) continue;
    const v = estimated1RM(s.weight_kg, s.reps);
    const cur = best.get(s.exercise_id);
    if (!cur || v > cur.e1rm) best.set(s.exercise_id, { e1rm: v, weight: s.weight_kg, reps: s.reps, date: s.date });
  }
  return best;
}

export function sessionDurationMs(s: WorkoutSession, now = Date.now(), pausedAt?: number | null) {
  const end = s.ended_at ? new Date(s.ended_at).getTime() : pausedAt ?? now;
  return Math.max(0, end - new Date(s.started_at).getTime() - s.paused_ms);
}
