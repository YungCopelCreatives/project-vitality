// Rules-based coach. No AI and no network: every statement comes from recorded data and fixed rules.
import type { ActivityEntry, BodyMeasurement, MealEntry, PelvicFloorSession, SleepEntry, WeightEntry, WellnessEntry, WorkoutSession, WorkoutSet } from "./types";
import { calorieAdjustment, estimated1RM, windowAverage, type DatedValue } from "./calc";
import { addDays, daysBetween, round, today } from "./util";

export type Tone = "good" | "info" | "caution" | "care";
export interface Insight {
  id: string;
  tone: Tone;
  title: string;
  body: string;
  href?: string;
  private?: boolean; // only shown inside Men's Performance
}

export interface CoachInput {
  asOf?: string;
  weights: WeightEntry[];
  measurements: BodyMeasurement[];
  meals: MealEntry[];
  sessions: WorkoutSession[];
  sets: WorkoutSet[];
  activity: ActivityEntry[];
  sleep: SleepEntry[];
  wellness: WellnessEntry[];
  pelvic: PelvicFloorSession[];
  targets: { calories: number; protein_g: number; steps: number; trainingDays: number };
}

const wv = (w: WeightEntry[]): DatedValue[] => w.map((x) => ({ date: x.date, value: x.weight_kg }));

function inLastDays<T extends { date: string }>(rows: T[], asOf: string, days: number) {
  const from = addDays(asOf, -(days - 1));
  return rows.filter((r) => r.date >= from && r.date <= asOf);
}

function dailyTotals(meals: MealEntry[]) {
  const by = new Map<string, { kcal: number; protein: number }>();
  for (const m of meals) {
    const d = by.get(m.date) ?? { kcal: 0, protein: 0 };
    d.kcal += m.kcal;
    d.protein += m.protein_g;
    by.set(m.date, d);
  }
  return by;
}

function bestE1RM(sets: WorkoutSet[]) {
  const by = new Map<string, number>();
  for (const s of sets) if (s.completed) by.set(s.exercise_id, Math.max(by.get(s.exercise_id) ?? 0, estimated1RM(s.weight_kg, s.reps)));
  return by;
}

export function weeklyNumbers(i: CoachInput) {
  const asOf = i.asOf ?? today();
  const thisW = windowAverage(wv(i.weights), asOf, 7);
  const lastW = windowAverage(wv(i.weights), addDays(asOf, -7), 7);
  const waists = i.measurements.filter((m) => m.waist_navel_cm).sort((a, b) => a.date.localeCompare(b.date));
  const waistNow = waists.at(-1);
  const waistPrev = waistNow ? [...waists].reverse().find((m) => daysBetween(m.date, waistNow.date) >= 6) : undefined;
  const totals = dailyTotals(inLastDays(i.meals, asOf, 7));
  const loggedDays = [...totals.values()];
  const proteinDays = loggedDays.filter((d) => d.protein >= i.targets.protein_g * 0.9).length;
  const calorieDays = loggedDays.filter((d) => d.kcal <= i.targets.calories * 1.05 && d.kcal >= i.targets.calories * 0.75).length;
  const sessions = inLastDays(i.sessions, asOf, 7).filter((s) => s.status === "completed").length;
  const steps = inLastDays(i.activity, asOf, 7).filter((a) => a.steps);
  const avgSteps = steps.length ? steps.reduce((s, a) => s + (a.steps ?? 0), 0) / steps.length : null;
  const cardioMin = inLastDays(i.activity, asOf, 7).reduce((s, a) => s + (a.type !== "steps" ? a.minutes ?? 0 : 0), 0);
  const sleep = inLastDays(i.sleep, asOf, 7);
  const avgSleep = sleep.length ? sleep.reduce((s, x) => s + x.hours, 0) / sleep.length : null;
  // strength: compare best e1RM in last 14 days vs the 14 before
  const recent = bestE1RM(inLastDays(i.sets, asOf, 14));
  const older = bestE1RM(i.sets.filter((s) => s.date < addDays(asOf, -13) && s.date >= addDays(asOf, -41)));
  let up = 0, down = 0, same = 0;
  recent.forEach((v, k) => {
    const o = older.get(k);
    if (!o) return;
    if (v > o * 1.02) up++;
    else if (v < o * 0.95) down++;
    else same++;
  });
  return {
    weightChange: thisW !== null && lastW !== null ? thisW - lastW : null,
    weightAvg: thisW,
    waistChange: waistNow && waistPrev ? waistNow.waist_navel_cm! - waistPrev.waist_navel_cm! : null,
    loggedDays: loggedDays.length,
    proteinDays,
    calorieDays,
    sessions,
    avgSteps,
    cardioMin,
    avgSleep,
    strength: up + down + same > 0 ? (down > up ? "down" : up > 0 ? "up" : "stable") : null,
  } as const;
}

/** Written weekly summary built only from recorded data. */
export function weeklySummary(i: CoachInput): string[] {
  const n = weeklyNumbers(i);
  const out: string[] = [];
  if (n.weightChange !== null) {
    const dir = n.weightChange < -0.05 ? "decreased" : n.weightChange > 0.05 ? "increased" : "held steady";
    out.push(`Your weekly average weight ${dir}${dir === "held steady" ? "" : ` by ${Math.abs(round(n.weightChange, 1))} kg`}.`);
  }
  if (n.waistChange !== null) {
    const dir = n.waistChange < -0.2 ? "decreased" : n.waistChange > 0.2 ? "increased" : "was unchanged";
    out.push(`Your waist measurement ${dir}${dir === "was unchanged" ? "" : ` by ${Math.abs(round(n.waistChange, 1))} cm`}.`);
  }
  if (n.strength) out.push(n.strength === "up" ? "Your strength improved." : n.strength === "down" ? "Your strength dipped." : "Your strength performance remained stable.");
  if (n.loggedDays) out.push(`You hit your protein target on ${n.proteinDays} of ${n.loggedDays} logged days.`);
  if (n.sessions) out.push(`You completed ${n.sessions} workout${n.sessions === 1 ? "" : "s"}.`);
  if (n.weightChange !== null && n.waistChange !== null && n.weightChange < 0 && n.waistChange < 0 && n.strength !== "down")
    out.push("Together, this suggests encouraging progress while preserving training performance.");
  if (!out.length) out.push("Not enough data for a weekly summary yet. Log your weight, waist and meals for a week and this will fill in.");
  return out;
}

export function coachInsights(i: CoachInput): Insight[] {
  const asOf = i.asOf ?? today();
  const out: Insight[] = [];
  const weights = [...i.weights].sort((a, b) => a.date.localeCompare(b.date));
  const n = weeklyNumbers(i);
  const weeks = weights.length ? daysBetween(weights[0].date, asOf) / 7 : 0;
  const latestW = weights.at(-1)?.weight_kg ?? 0;

  // Weight trend rules
  if (n.weightChange !== null && latestW) {
    const pct = (-n.weightChange / latestW) * 100;
    if (pct > 1.0)
      out.push({ id: "too-fast", tone: "caution", title: "Weight is falling quickly", body: `Your weekly average dropped ${round(-n.weightChange, 1)} kg (over 1% of body weight). Review your calorie intake and recovery. A slightly smaller deficit protects muscle.`, href: "/nutrition" });
    if (n.waistChange !== null && Math.abs(n.weightChange) < 0.2 && n.waistChange <= -0.5)
      out.push({ id: "recomp", tone: "good", title: "Recomposition may be happening", body: `Your weight is stable but your waist is down ${round(-n.waistChange, 1)} cm. That pattern often means fat loss alongside muscle gain.`, href: "/analytics" });
    if (n.weightChange > 0.3 && weeks >= 1)
      out.push({ id: "uptick", tone: "info", title: "Small weight increase this week", body: "Short-term increases are often water, salt, carbs or gut content, not fat. Watch the 2–3 week trend before changing anything." });
    if (n.weightChange !== null && Math.abs(n.weightChange) < 0.2 && n.strength === "up")
      out.push({ id: "stable-strong", tone: "good", title: "Weight stable, strength improving", body: "You're getting stronger at the same body weight. Keep protein high and keep tracking your waist." });
  }
  const adj = calorieAdjustment(n.weightChange, latestW || 1, weeks);
  if (adj && adj.change !== 0)
    out.push({ id: "cal-adjust", tone: "info", title: adj.change > 0 ? `Consider +${adj.change} kcal` : `Consider ${adj.change} kcal`, body: adj.reason, href: "/profile/goals" });

  // Nutrition
  if (n.loggedDays >= 3 && n.proteinDays / n.loggedDays < 0.5)
    out.push({ id: "protein-low", tone: "caution", title: "Protein is often below target", body: "Affordable options: eggs, pilchards, tuna, chicken thighs, sugar beans, amasi and Greek yoghurt. Add one protein portion to each meal.", href: "/nutrition" });

  // Training adherence
  const sessions14 = inLastDays(i.sessions, asOf, 14).filter((s) => s.status === "completed").length;
  const planned14 = i.targets.trainingDays * 2;
  if (weeks >= 2 && planned14 > 0 && sessions14 / planned14 < 0.5)
    out.push({ id: "adherence", tone: "info", title: "Training is falling behind plan", body: `You've done ${sessions14} of ${planned14} planned sessions in two weeks. A plan with fewer days you can actually stick to will beat an ideal one.`, href: "/training" });
  const painRecent = inLastDays(i.sessions, asOf, 14).some((s) => s.pain_reported);
  if (painRecent)
    out.push({ id: "pain", tone: "caution", title: "Pain reported in a recent workout", body: "Weights won't be increased automatically for exercises done in that session. If pain persists or is sharp, get it checked by a physiotherapist or doctor." });

  // Recovery
  const sleep7 = inLastDays(i.sleep, asOf, 7);
  if (sleep7.length >= 3) {
    const avgQ = sleep7.reduce((s, x) => s + x.quality, 0) / sleep7.length;
    const avgH = sleep7.reduce((s, x) => s + x.hours, 0) / sleep7.length;
    if (avgQ <= 2.5 || avgH < 6.5)
      out.push({ id: "sleep", tone: "caution", title: "Sleep has been poor", body: `This week you averaged ${round(avgH, 1)} h with a quality of ${round(avgQ, 1)}/5. Review your recovery and sleep habits: keep a consistent wake time, no caffeine after 2 pm, and a cool, dark room.`, href: "/learn/sleep-recovery" });
  }

  // Steps
  if (n.avgSteps !== null && n.avgSteps < i.targets.steps * 0.7)
    out.push({ id: "steps", tone: "info", title: "Steps are below target", body: `You're averaging ${Math.round(n.avgSteps).toLocaleString("en-ZA")} steps against a ${i.targets.steps.toLocaleString("en-ZA")} target. A 15-minute walk after two meals closes most of the gap.` });

  // Men's performance (private)
  const well = [...i.wellness].sort((a, b) => a.date.localeCompare(b.date));
  const recentWell = inLastDays(well, asOf, 28);
  const difficulty = recentWell.filter((w) => w.persistent_difficulty || (w.erection_quality !== null && w.erection_quality <= 2));
  if (recentWell.some((w) => w.persistent_difficulty) || difficulty.length >= 3)
    out.push({ id: "ed-care", tone: "care", private: true, title: "Consider speaking to a healthcare professional", body: "You've recorded repeated erection difficulties. This is common and often treatable, and it can be an early sign of heart or blood-sugar problems worth checking. A GP or men's health clinic is the right next step. This app can't diagnose the cause.", href: "/learn/erectile-health" });
  if (inLastDays(i.pelvic, asOf, 14).some((p) => p.discomfort))
    out.push({ id: "pelvic-pain", tone: "care", private: true, title: "Stop pelvic-floor exercises for now", body: "You reported discomfort. Pause the routine and consider an assessment by a qualified pelvic-health physiotherapist." });

  if (!out.length && weights.length)
    out.push({ id: "steady", tone: "good", title: "On track", body: "Nothing needs changing based on your recent entries. Keep logging." });
  return out;
}
