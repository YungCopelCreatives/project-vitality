import { test } from "node:test";
import assert from "node:assert/strict";
import { bmi, calorieAdjustment, dailyTargets, estimated1RM, macrosFor, mifflinStJeor, movingAverage, navyBodyFat, progressToward, tdee, trendPerWeek, weeklyRate } from "../lib/calc";
import { generatePlan, estimateMinutes, PROGRAMMES } from "../lib/programmes";
import { EXERCISE_BY_ID } from "../lib/data/exercises";
import { planDay, mergeFoods } from "../lib/nutrition";
import { coachInsights, weeklySummary } from "../lib/coach";
import { suggestLoad } from "../lib/training";
import { SEED_FOODS } from "../lib/data/foods";

test("BMI for the default profile (110 kg, 188 cm)", () => {
  assert.equal(Math.round(bmi(110, 188) * 10) / 10, 31.1);
});

test("Mifflin-St Jeor and TDEE", () => {
  // 10*110 + 6.25*188 - 5*26 + 5 = 2150
  assert.equal(mifflinStJeor("male", 110, 188, 26), 2150);
  assert.equal(Math.round(tdee(2150, "moderate")), 3333);
});

test("Daily targets: conservative deficit, protein from target weight", () => {
  const t = dailyTargets({ sex: "male", age: 26, height_cm: 188, weight_kg: 110, activity: "moderate", deficit_kcal: 400, protein_g_per_kg: 1.8, reference_weight_kg: 100 });
  assert.equal(t.maintenance, 3333);
  assert.equal(t.calories, 2933);
  assert.equal(t.protein_g, 180);
  assert.ok(t.carbs_g > 0 && t.fat_g > 0);
});

test("Deficit is capped at 500 kcal and never below BMR", () => {
  const t = dailyTargets({ sex: "male", age: 26, height_cm: 188, weight_kg: 110, activity: "sedentary", deficit_kcal: 2000, protein_g_per_kg: 1.8, reference_weight_kg: 100 });
  assert.ok(t.deficit <= 500);
  assert.equal(t.calories, t.bmr); // 2580 - 500 would fall below BMR 2150, so it's held at BMR
  assert.ok(t.floorApplied);
  const mod = dailyTargets({ sex: "male", age: 26, height_cm: 188, weight_kg: 110, activity: "moderate", deficit_kcal: 2000, protein_g_per_kg: 1.8, reference_weight_kg: 100 });
  assert.equal(mod.deficit, 500);
  const low = dailyTargets({ sex: "male", age: 60, height_cm: 160, weight_kg: 55, activity: "sedentary", deficit_kcal: 500, protein_g_per_kg: 1.6, reference_weight_kg: 55 });
  assert.ok(low.calories >= low.bmr);
});

test("US Navy body-fat estimate is plausible and rejects bad input", () => {
  const v = navyBodyFat("male", 188, 110, 42)!;
  assert.ok(v > 20 && v < 35, `got ${v}`);
  assert.equal(navyBodyFat("male", 188, 40, 42), null);
});

test("7-day moving average and weekly rate", () => {
  const pts = Array.from({ length: 14 }, (_, k) => ({ date: `2026-12-${String(k + 1).padStart(2, "0")}`, value: 110 - k * 0.1 }));
  const avg = movingAverage(pts);
  assert.equal(avg.length, 14);
  const r = weeklyRate(pts, "2026-12-14")!;
  assert.ok(Math.abs(r - -0.7) < 1e-9, `rate ${r}`);
  const tr = trendPerWeek(pts)!;
  assert.ok(Math.abs(tr - -0.7) < 1e-9);
});

test("Calorie adjustment needs 3 weeks and follows the 0.25–1%/wk band", () => {
  assert.equal(calorieAdjustment(-0.5, 110, 2), null);
  assert.equal(calorieAdjustment(-1.5, 110, 4)!.change, 150);
  assert.equal(calorieAdjustment(-0.1, 110, 4)!.change, -100);
  assert.equal(calorieAdjustment(-0.6, 110, 4)!.change, 0);
});

test("Progress, e1RM and macros", () => {
  assert.equal(progressToward(110, 105, 100), 0.5);
  assert.equal(Math.round(estimated1RM(100, 5)), 117);
  const pap = SEED_FOODS.find((f) => f.id === "seed:pap")!;
  assert.deepEqual(macrosFor(pap, 250), { kcal: 275, protein_g: 6.3, carbs_g: 60, fat_g: 1, fibre_g: 2.5 });
});

test("Workout generator respects equipment, time and recovery", () => {
  for (const p of PROGRAMMES) {
    const plan = generatePlan({ programmeId: p.id, equipment: "bodyweight", experience: "beginner", sessionMinutes: 45, recovery: "good" });
    for (const day of plan) for (const ex of day.exercises) assert.ok(EXERCISE_BY_ID.get(ex.exercise_id)!.equipment.includes("bodyweight"), `${p.id} ${ex.exercise_id}`);
  }
  const short = generatePlan({ programmeId: "upperlower-4", equipment: "full_gym", experience: "intermediate", sessionMinutes: 40, recovery: "good" });
  const long = generatePlan({ programmeId: "upperlower-4", equipment: "full_gym", experience: "intermediate", sessionMinutes: 90, recovery: "good" });
  assert.ok(estimateMinutes(short[0].exercises) <= estimateMinutes(long[0].exercises));
  const low = generatePlan({ programmeId: "cardio-3", equipment: "full_gym", experience: "intermediate", sessionMinutes: 60, recovery: "low" });
  assert.ok(!low.flatMap((d) => d.exercises).some((e) => e.exercise_id === "intervals"));
  const injured = generatePlan({ programmeId: "fullbody-3", equipment: "full_gym", experience: "intermediate", sessionMinutes: 60, recovery: "good", injuries: "lower back" });
  assert.ok(!injured.flatMap((d) => d.exercises).some((e) => e.exercise_id === "deadlift"));
});

test("Progressive overload doesn't increase after pain", () => {
  const ex = EXERCISE_BY_ID.get("bench-press")!;
  const base = { id: "s", workout_id: null, name: "x", started_at: "2026-12-01T10:00:00Z", ended_at: null, paused_ms: 0, status: "completed" as const, recovery_rating: 4, date: "2026-12-01" };
  const sets = [0, 1, 2, 3].map((i) => ({ id: String(i), session_id: "s", exercise_id: "bench-press", set_index: i, weight_kg: 80, reps: 8, completed: true, rpe: null, date: "2026-12-01" }));
  assert.equal(suggestLoad(ex, "6–8", { session: { ...base, pain_reported: false }, sets }).weight, 82.5);
  assert.equal(suggestLoad(ex, "6–8", { session: { ...base, pain_reported: true }, sets }).weight, 80);
});

test("Meal planner hits protein and respects restrictions", () => {
  const foods = mergeFoods([]);
  const p = planDay({ foods, calories: 2900, protein: 180, budgetPerDay: null, quickOnly: false, restrictions: "no pork, no beef", variant: 0 });
  assert.equal(p.meals.length, 4);
  assert.ok(p.totals.protein >= 180 * 0.9, `protein ${p.totals.protein}`);
  assert.ok(!p.meals.some((m) => m.items.some((i) => /wors|beef|biltong/i.test(i.food.name))));
});

test("Coach only speaks from data, and keeps sexual-health insights private", () => {
  const empty = { weights: [], measurements: [], meals: [], sessions: [], sets: [], activity: [], sleep: [], wellness: [], pelvic: [], targets: { calories: 2900, protein_g: 180, steps: 8000, trainingDays: 4 } };
  assert.equal(coachInsights(empty).length, 0);
  assert.match(weeklySummary(empty)[0], /Not enough data/);
  const w = { ...empty, asOf: "2026-12-20", wellness: [{ id: "1", date: "2026-12-19", libido: 3, morning_erections: 2, erection_quality: 2, confidence: 3, energy: 3, stress: 3, sleep: 3, satisfaction: 3, persistent_difficulty: true }] };
  const ins = coachInsights(w);
  const care = ins.find((i) => i.id === "ed-care")!;
  assert.ok(care.private);
});
