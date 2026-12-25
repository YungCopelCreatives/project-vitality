"use client";

import { useMemo } from "react";
import { useGoals, useProfile, useTable } from "./hooks";
import { dailyTargets, movingAverage } from "./calc";
import { sortByDate, today } from "./util";
import { DEFAULT_PROFILE } from "./defaults";
import { coachInsights, weeklyNumbers, weeklySummary, type CoachInput } from "./coach";

/** Current weight, targets and trend shared by several screens. */
export function useBody() {
  const { profile } = useProfile();
  const { goals } = useGoals();
  const weights = useTable("weight_entries");
  const measurements = useTable("body_measurements");
  const p = profile ?? ({ id: "", ...DEFAULT_PROFILE } as NonNullable<typeof profile>);

  return useMemo(() => {
    const ws = sortByDate(weights.rows);
    const ms = sortByDate(measurements.rows);
    const current = ws.at(-1)?.weight_kg ?? p.start_weight_kg;
    const avg = movingAverage(ws.map((w) => ({ date: w.date, value: w.weight_kg })));
    const targets = dailyTargets({
      sex: p.sex,
      age: p.age,
      height_cm: p.height_cm,
      weight_kg: current,
      activity: p.activity_level,
      deficit_kcal: goals.deficit_kcal,
      protein_g_per_kg: goals.protein_g_per_kg,
      reference_weight_kg: goals.target_weight_kg,
      calorie_override: goals.calorie_override,
      protein_override: goals.protein_override,
      water_override_ml: goals.water_ml,
    });
    const latestWaist = [...ms].reverse().find((m) => m.waist_navel_cm)?.waist_navel_cm ?? null;
    const firstWaist = ms.find((m) => m.waist_navel_cm)?.waist_navel_cm ?? null;
    return {
      profile: p,
      goals,
      weights: ws,
      measurements: ms,
      current,
      start: p.start_weight_kg,
      sevenDayAvg: avg.at(-1)?.value ?? null,
      avgSeries: avg,
      targets,
      latestWaist,
      firstWaist,
      loading: weights.loading || measurements.loading,
      today: today(),
    };
  }, [p, goals, weights.rows, measurements.rows, weights.loading, measurements.loading]);
}

/** Totals for one day, computed only from what was logged. */
export function useDay(date: string = today()) {
  const meals = useTable("meal_entries");
  const activity = useTable("activity_entries");
  const sessions = useTable("workout_sessions");
  const logs = useTable("daily_logs");
  return useMemo(() => {
    const m = meals.rows.filter((x) => x.date === date);
    const sum = (k: "kcal" | "protein_g" | "carbs_g" | "fat_g" | "fibre_g") => m.reduce((s, x) => s + x[k], 0);
    const acts = activity.rows.filter((a) => a.date === date);
    const stepRows = acts.filter((a) => a.steps);
    const steps = stepRows.length ? Math.max(...stepRows.map((a) => a.steps ?? 0)) : null;
    const activeMin = acts.reduce((s, a) => s + (a.minutes ?? 0), 0);
    const burned = acts.some((a) => a.kcal) ? acts.reduce((s, a) => s + (a.kcal ?? 0), 0) : null;
    const hrRows = [...activity.rows].filter((a) => a.resting_hr).sort((a, b) => a.date.localeCompare(b.date));
    const daySessions = sessions.rows.filter((s) => s.date === date);
    const completed = daySessions.filter((s) => s.status === "completed");
    const sessionMin = completed.reduce((s, x) => s + (x.ended_at ? (new Date(x.ended_at).getTime() - new Date(x.started_at).getTime() - x.paused_ms) / 60000 : 0), 0);
    const log = logs.rows.find((l) => l.date === date) ?? null;
    return {
      meals: m,
      kcal: sum("kcal"),
      protein: sum("protein_g"),
      carbs: sum("carbs_g"),
      fat: sum("fat_g"),
      fibre: sum("fibre_g"),
      steps,
      activeMin: Math.round(activeMin + sessionMin),
      burned,
      restingHr: hrRows.at(-1)?.resting_hr ?? null,
      workoutDone: completed.length > 0,
      water: log?.water_ml ?? 0,
      log,
      loading: meals.loading || activity.loading,
    };
  }, [meals.rows, activity.rows, sessions.rows, logs.rows, date, meals.loading, activity.loading]);
}

export function useCoach() {
  const body = useBody();
  const meals = useTable("meal_entries");
  const sessions = useTable("workout_sessions");
  const sets = useTable("workout_sets");
  const activity = useTable("activity_entries");
  const sleep = useTable("sleep_entries");
  const wellness = useTable("wellness_entries");
  const pelvic = useTable("pelvic_floor_sessions");
  return useMemo(() => {
    const input: CoachInput = {
      weights: body.weights,
      measurements: body.measurements,
      meals: meals.rows,
      sessions: sessions.rows,
      sets: sets.rows,
      activity: activity.rows,
      sleep: sleep.rows,
      wellness: wellness.rows,
      pelvic: pelvic.rows,
      targets: { calories: body.targets.calories, protein_g: body.targets.protein_g, steps: body.goals.daily_steps, trainingDays: body.profile.training_days },
    };
    return { input, insights: coachInsights(input), summary: weeklySummary(input), numbers: weeklyNumbers(input) };
  }, [body, meals.rows, sessions.rows, sets.rows, activity.rows, sleep.rows, wellness.rows, pelvic.rows]);
}
