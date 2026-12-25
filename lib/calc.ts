// Pure, reproducible calculations. Covered by tests/calc.test.ts.
import type { ActivityLevel, Sex } from "./types";

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  athlete: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Desk job, little exercise",
  light: "Light exercise 1–3 days a week",
  moderate: "Training 3–5 days a week",
  very: "Hard training 6–7 days a week",
  athlete: "Physical job plus hard training",
};

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiCategory(v: number): string {
  if (v < 18.5) return "Below range";
  if (v < 25) return "Within range";
  if (v < 30) return "Above range";
  return "Well above range";
}

/** Mifflin-St Jeor basal metabolic rate, kcal/day. */
export function mifflinStJeor(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

export function tdee(bmr: number, level: ActivityLevel): number {
  return bmr * ACTIVITY_FACTORS[level];
}

export interface Targets {
  bmr: number;
  maintenance: number;
  calories: number;
  deficit: number;
  protein_g: number;
  fat_g: number;
  carbs_g: number;
  fibre_g: number;
  water_ml: number;
  floorApplied: boolean;
}

export interface TargetInput {
  sex: Sex;
  age: number;
  height_cm: number;
  weight_kg: number;
  activity: ActivityLevel;
  deficit_kcal: number;
  protein_g_per_kg: number;
  reference_weight_kg: number; // usually the target weight, so protein isn't inflated by fat mass
  calorie_override?: number | null;
  protein_override?: number | null;
  water_override_ml?: number | null;
}

/**
 * Daily targets. The deficit is capped at 500 kcal (conservative fat loss, no crash diets), and calories never go
 * below BMR or 1,500 kcal for men / 1,200 kcal for women.
 */
export function dailyTargets(i: TargetInput): Targets {
  const bmr = mifflinStJeor(i.sex, i.weight_kg, i.height_cm, i.age);
  const maintenance = tdee(bmr, i.activity);
  const deficit = Math.max(0, Math.min(500, i.deficit_kcal));
  const floor = Math.max(bmr, i.sex === "male" ? 1500 : 1200);
  let calories = i.calorie_override ?? maintenance - deficit;
  let floorApplied = false;
  if (!i.calorie_override && calories < floor) {
    calories = floor;
    floorApplied = true;
  }
  const protein_g = i.protein_override ?? i.protein_g_per_kg * i.reference_weight_kg;
  const fat_g = Math.max((calories * 0.25) / 9, 0.6 * i.reference_weight_kg);
  const carbs_g = Math.max(0, (calories - protein_g * 4 - fat_g * 9) / 4);
  const fibre_g = (calories / 1000) * 14;
  const water_ml = i.water_override_ml ?? Math.min(4500, Math.round((i.weight_kg * 33) / 100) * 100);
  return {
    bmr: Math.round(bmr),
    maintenance: Math.round(maintenance),
    calories: Math.round(calories),
    deficit: Math.round(maintenance - calories),
    protein_g: Math.round(protein_g),
    fat_g: Math.round(fat_g),
    carbs_g: Math.round(carbs_g),
    fibre_g: Math.round(fibre_g),
    water_ml,
    floorApplied,
  };
}

/** US Navy circumference estimate (cm). Returns null if inputs are missing or out of range. */
export function navyBodyFat(sex: Sex, heightCm: number, waistCm: number, neckCm: number, hipCm?: number | null): number | null {
  if (!heightCm || !waistCm || !neckCm) return null;
  let v: number;
  if (sex === "male") {
    if (waistCm - neckCm <= 0) return null;
    v = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  } else {
    if (!hipCm || waistCm + hipCm - neckCm <= 0) return null;
    v = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
  }
  if (!Number.isFinite(v) || v < 2 || v > 70) return null;
  return Math.round(v * 10) / 10;
}

export function waistToHeight(waistCm: number, heightCm: number): number {
  return waistCm / heightCm;
}

export interface DatedValue {
  date: string;
  value: number;
}

/** Mean of the values in the 7 days ending on `endDate` (inclusive). */
export function windowAverage(points: DatedValue[], endDate: string, days = 7): number | null {
  const end = new Date(endDate + "T12:00:00").getTime();
  const start = end - (days - 1) * 86400000;
  const inWin = points.filter((p) => {
    const t = new Date(p.date + "T12:00:00").getTime();
    return t >= start && t <= end;
  });
  if (!inWin.length) return null;
  return inWin.reduce((s, p) => s + p.value, 0) / inWin.length;
}

/** Trailing moving average for each point (smooths daily water-weight noise). */
export function movingAverage(points: DatedValue[], days = 7): DatedValue[] {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  return sorted.map((p) => ({ date: p.date, value: windowAverage(sorted, p.date, days)! }));
}

/**
 * Weekly rate of change: this week's average minus the previous week's average (kg/week).
 * Needs entries in both windows; otherwise null.
 */
export function weeklyRate(points: DatedValue[], asOf: string): number | null {
  const thisWeek = windowAverage(points, asOf, 7);
  const prevEnd = new Date(new Date(asOf + "T12:00:00").getTime() - 7 * 86400000);
  const prevKey = prevEnd.toISOString().slice(0, 10);
  const lastWeek = windowAverage(points, prevKey, 7);
  if (thisWeek === null || lastWeek === null) return null;
  return thisWeek - lastWeek;
}

/** Linear-regression slope in units per week over all points (needs >= 2 points spanning >= 7 days). */
export function trendPerWeek(points: DatedValue[]): number | null {
  if (points.length < 2) return null;
  const t0 = new Date(points[0].date + "T12:00:00").getTime();
  const xs = points.map((p) => (new Date(p.date + "T12:00:00").getTime() - t0) / 86400000);
  const span = Math.max(...xs) - Math.min(...xs);
  if (span < 7) return null;
  const ys = points.map((p) => p.value);
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let num = 0;
  let den = 0;
  xs.forEach((x, k) => {
    num += (x - mx) * (ys[k] - my);
    den += (x - mx) ** 2;
  });
  if (den === 0) return null;
  return (num / den) * 7;
}

export function progressToward(start: number, current: number, target: number): number {
  if (start === target) return 1;
  const p = (start - current) / (start - target);
  return Math.max(0, Math.min(1, p));
}

/**
 * Adaptive calorie suggestion after at least 3 weeks of weigh-ins.
 * Target loss band is 0.25–1.0% of body weight per week.
 */
export function calorieAdjustment(ratePerWeekKg: number | null, weightKg: number, weeksOfData: number): { change: number; reason: string } | null {
  if (ratePerWeekKg === null || weeksOfData < 3) return null;
  const pct = (-ratePerWeekKg / weightKg) * 100; // positive = losing
  if (pct > 1.0) return { change: +150, reason: "Weight is dropping faster than 1% a week. Eating a little more protects muscle and recovery." };
  if (pct < 0.25) return { change: -100, reason: "The weekly average has barely moved for 3+ weeks. A small 100 kcal cut is a gentle next step." };
  return { change: 0, reason: "You're losing 0.25–1% a week, a sustainable pace. Keep the current target." };
}

/** Epley estimated one-rep max. */
export function estimated1RM(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export function volume(sets: { weight_kg: number; reps: number; completed: boolean }[]): number {
  return sets.filter((s) => s.completed).reduce((s, x) => s + x.weight_kg * x.reps, 0);
}

export function macrosFor(food: { kcal_100g: number; protein_100g: number; carbs_100g: number; fat_100g: number; fibre_100g: number }, grams: number) {
  const f = grams / 100;
  return {
    kcal: Math.round(food.kcal_100g * f),
    protein_g: Math.round(food.protein_100g * f * 10) / 10,
    carbs_g: Math.round(food.carbs_100g * f * 10) / 10,
    fat_g: Math.round(food.fat_100g * f * 10) / 10,
    fibre_g: Math.round(food.fibre_100g * f * 10) / 10,
  };
}
