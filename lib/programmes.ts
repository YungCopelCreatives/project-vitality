import type { Equipment, Exercise, Experience, PlannedExercise, Workout } from "@/lib/types";
import { EXERCISES, EXERCISE_BY_ID, LEVEL_RANK } from "@/lib/data/exercises";

type Slot = { pick: string[]; pattern: Exercise["pattern"]; sets?: number; reps?: string; optional?: boolean };
type Day = { name: string; focus: string; slots: Slot[] };
export interface Programme {
  id: string;
  name: string;
  days: number;
  level: Experience;
  equipment: Equipment[];
  summary: string;
  schedule: Day[];
}

const core: Slot = { pick: ["dead-bug", "plank", "pallof-press", "reverse-crunch"], pattern: "core", optional: true };
const core2: Slot = { pick: ["side-plank", "cable-crunch", "reverse-crunch"], pattern: "core", optional: true };
const z2: Slot = { pick: ["zone2-walk", "zone2-cycle"], pattern: "cardio", sets: 1, reps: "20 min", optional: true };

export const PROGRAMMES: Programme[] = [
  {
    id: "fullbody-3", name: "3-day full body", days: 3, level: "beginner", equipment: ["full_gym", "home_dumbbells"],
    summary: "Three full-body sessions a week. The best fit when time is short and you're losing fat while keeping muscle.",
    schedule: [
      { name: "Full body A", focus: "Squat + push + pull", slots: [{ pick: ["back-squat", "goblet-squat"], pattern: "squat" }, { pick: ["bench-press", "db-bench"], pattern: "push" }, { pick: ["barbell-row", "db-row"], pattern: "pull" }, { pick: ["rdl"], pattern: "hinge", sets: 2 }, core, z2] },
      { name: "Full body B", focus: "Hinge + press + pull-up", slots: [{ pick: ["deadlift", "rdl"], pattern: "hinge" }, { pick: ["ohp"], pattern: "push" }, { pick: ["pull-up", "lat-pulldown"], pattern: "pull" }, { pick: ["walking-lunge"], pattern: "lunge", sets: 2 }, core2, z2] },
      { name: "Full body C", focus: "Single-leg + incline + row", slots: [{ pick: ["split-squat", "leg-press"], pattern: "lunge" }, { pick: ["incline-db-press"], pattern: "push" }, { pick: ["seated-row", "db-row"], pattern: "pull" }, { pick: ["hip-thrust"], pattern: "hinge" }, { pick: ["farmer-carry"], pattern: "carry", optional: true }, core] },
    ],
  },
  {
    id: "upperlower-4", name: "4-day upper/lower", days: 4, level: "intermediate", equipment: ["full_gym", "home_dumbbells"],
    summary: "Train each muscle twice a week with enough volume to keep your strength during a calorie deficit.",
    schedule: [
      { name: "Upper strength", focus: "Heavy press + row", slots: [{ pick: ["bench-press", "db-bench"], pattern: "push" }, { pick: ["barbell-row", "db-row"], pattern: "pull" }, { pick: ["ohp"], pattern: "push", sets: 3 }, { pick: ["pull-up", "lat-pulldown"], pattern: "pull" }, { pick: ["db-curl"], pattern: "pull", optional: true }, { pick: ["tricep-pushdown", "push-up"], pattern: "push", optional: true }] },
      { name: "Lower strength", focus: "Squat + hinge", slots: [{ pick: ["back-squat", "goblet-squat"], pattern: "squat" }, { pick: ["rdl"], pattern: "hinge" }, { pick: ["walking-lunge"], pattern: "lunge" }, { pick: ["hip-thrust"], pattern: "hinge", optional: true }, core, core2] },
      { name: "Upper volume", focus: "Incline + pulldown", slots: [{ pick: ["incline-db-press"], pattern: "push" }, { pick: ["lat-pulldown", "pull-up"], pattern: "pull" }, { pick: ["seated-row", "db-row"], pattern: "pull" }, { pick: ["dips", "push-up"], pattern: "push" }, { pick: ["lateral-raise"], pattern: "push", optional: true }, { pick: ["db-curl"], pattern: "pull", optional: true }] },
      { name: "Lower volume", focus: "Deadlift + single leg", slots: [{ pick: ["deadlift", "rdl"], pattern: "hinge" }, { pick: ["leg-press", "goblet-squat"], pattern: "squat" }, { pick: ["split-squat"], pattern: "lunge" }, { pick: ["farmer-carry"], pattern: "carry", optional: true }, core, z2] },
    ],
  },
  {
    id: "hypertrophy-5", name: "5-day hypertrophy", days: 5, level: "advanced", equipment: ["full_gym"],
    summary: "More weekly volume for experienced lifters who recover well. Not ideal when sleep or stress is poor.",
    schedule: [
      { name: "Push", focus: "Chest, shoulders, triceps", slots: [{ pick: ["bench-press"], pattern: "push" }, { pick: ["incline-db-press"], pattern: "push" }, { pick: ["ohp"], pattern: "push" }, { pick: ["lateral-raise"], pattern: "push" }, { pick: ["tricep-pushdown"], pattern: "push", optional: true }] },
      { name: "Pull", focus: "Back, biceps", slots: [{ pick: ["pull-up", "lat-pulldown"], pattern: "pull" }, { pick: ["barbell-row"], pattern: "pull" }, { pick: ["seated-row"], pattern: "pull" }, { pick: ["db-curl"], pattern: "pull" }, core] },
      { name: "Legs", focus: "Quads, glutes, hamstrings", slots: [{ pick: ["back-squat"], pattern: "squat" }, { pick: ["rdl"], pattern: "hinge" }, { pick: ["leg-press"], pattern: "squat" }, { pick: ["walking-lunge"], pattern: "lunge" }, core2] },
      { name: "Upper", focus: "Mixed upper", slots: [{ pick: ["db-bench"], pattern: "push" }, { pick: ["db-row"], pattern: "pull" }, { pick: ["dips"], pattern: "push" }, { pick: ["lat-pulldown"], pattern: "pull" }, { pick: ["lateral-raise"], pattern: "push", optional: true }] },
      { name: "Lower + conditioning", focus: "Hinge + carries", slots: [{ pick: ["deadlift"], pattern: "hinge" }, { pick: ["split-squat"], pattern: "lunge" }, { pick: ["hip-thrust"], pattern: "hinge" }, { pick: ["farmer-carry"], pattern: "carry" }, z2] },
    ],
  },
  {
    id: "home-3", name: "Home workout", days: 3, level: "beginner", equipment: ["home_dumbbells", "bodyweight"],
    summary: "Uses dumbbells, or just your bodyweight and a sturdy table. No gym needed.",
    schedule: [
      { name: "Home A", focus: "Legs + push", slots: [{ pick: ["goblet-squat", "bw-squat"], pattern: "squat" }, { pick: ["push-up"], pattern: "push" }, { pick: ["db-row", "inverted-row"], pattern: "pull" }, { pick: ["hip-thrust"], pattern: "hinge" }, core] },
      { name: "Home B", focus: "Hinge + pull", slots: [{ pick: ["rdl", "hip-thrust"], pattern: "hinge" }, { pick: ["inverted-row", "db-row"], pattern: "pull" }, { pick: ["split-squat"], pattern: "lunge" }, { pick: ["ohp", "push-up"], pattern: "push" }, core2] },
      { name: "Home C", focus: "Circuit + core", slots: [{ pick: ["walking-lunge"], pattern: "lunge" }, { pick: ["push-up"], pattern: "push" }, { pick: ["inverted-row"], pattern: "pull" }, { pick: ["bw-squat", "goblet-squat"], pattern: "squat" }, core, z2] },
    ],
  },
  {
    id: "beginner-2", name: "Beginner start", days: 2, level: "beginner", equipment: ["full_gym", "home_dumbbells", "bodyweight"],
    summary: "Two simple sessions to learn the movements and build the habit. Move up to 3 days after about 4 weeks.",
    schedule: [
      { name: "Start A", focus: "Learn the basics", slots: [{ pick: ["goblet-squat", "bw-squat"], pattern: "squat", sets: 2 }, { pick: ["db-bench", "push-up"], pattern: "push", sets: 2 }, { pick: ["lat-pulldown", "db-row", "inverted-row"], pattern: "pull", sets: 2 }, core] },
      { name: "Start B", focus: "Hinge + carry", slots: [{ pick: ["rdl", "hip-thrust"], pattern: "hinge", sets: 2 }, { pick: ["incline-db-press", "push-up"], pattern: "push", sets: 2 }, { pick: ["seated-row", "inverted-row"], pattern: "pull", sets: 2 }, { pick: ["farmer-carry"], pattern: "carry", optional: true }, core2] },
    ],
  },
  {
    id: "cardio-3", name: "Cardio and conditioning", days: 3, level: "beginner", equipment: ["full_gym", "home_dumbbells", "bodyweight"],
    summary: "Builds your aerobic base, mostly Zone 2 with one optional interval day. It pairs well with any lifting plan.",
    schedule: [
      { name: "Zone 2 base", focus: "Steady aerobic work", slots: [{ pick: ["zone2-walk", "zone2-cycle"], pattern: "cardio", sets: 1, reps: "35 min" }, core] },
      { name: "Intervals", focus: "Short hard efforts", slots: [{ pick: ["intervals"], pattern: "cardio" }, { pick: ["zone2-walk"], pattern: "cardio", sets: 1, reps: "10 min cool-down" }] },
      { name: "Long easy", focus: "Longer Zone 2", slots: [{ pick: ["zone2-walk", "zone2-cycle"], pattern: "cardio", sets: 1, reps: "45 min" }, core2] },
    ],
  },
];

export interface GenerateInput {
  programmeId: string;
  equipment: Equipment;
  experience: Experience;
  sessionMinutes: number;
  recovery: "good" | "ok" | "low";
  injuries?: string;
}

function fits(e: Exercise, equipment: Equipment, experience: Experience) {
  return e.equipment.includes(equipment) && LEVEL_RANK[e.difficulty] <= LEVEL_RANK[experience] + (experience === "beginner" ? 0 : 1);
}

function choose(slot: Slot, equipment: Equipment, experience: Experience, avoid: Set<string>): Exercise | null {
  for (const id of slot.pick) {
    const e = EXERCISE_BY_ID.get(id);
    if (e && fits(e, equipment, experience) && !avoid.has(id)) return e;
  }
  return EXERCISES.find((e) => e.pattern === slot.pattern && fits(e, equipment, experience) && !avoid.has(e.id)) ?? null;
}

export function estimateMinutes(list: PlannedExercise[]): number {
  let s = 8 * 60; // warm-up
  for (const p of list) {
    const e = EXERCISE_BY_ID.get(p.exercise_id);
    if (e?.pattern === "cardio") {
      const m = parseInt(p.reps, 10);
      s += Number.isFinite(m) && p.sets === 1 ? m * 60 : p.sets * 120;
      continue;
    }
    s += p.sets * (45 + p.rest_s);
  }
  return Math.round(s / 60);
}

/** Avoids exercises that load an injured area named in free text. */
function injuryAvoid(injuries = ""): Set<string> {
  const t = injuries.toLowerCase();
  const avoid = new Set<string>();
  if (/back|spine|disc/.test(t)) ["deadlift", "back-squat", "barbell-row"].forEach((x) => avoid.add(x));
  if (/shoulder|rotator/.test(t)) ["ohp", "dips", "bench-press"].forEach((x) => avoid.add(x));
  if (/knee/.test(t)) ["walking-lunge", "split-squat", "back-squat", "intervals"].forEach((x) => avoid.add(x));
  if (/wrist/.test(t)) ["push-up"].forEach((x) => avoid.add(x));
  return avoid;
}

/** Deterministic workout generator: equipment, experience, time available and recovery all shape the plan. */
export function generatePlan(i: GenerateInput): Omit<Workout, "id">[] {
  const prog = PROGRAMMES.find((p) => p.id === i.programmeId) ?? PROGRAMMES[0];
  const avoid = injuryAvoid(i.injuries);
  if (i.recovery === "low") avoid.add("intervals");
  return prog.schedule.map((day, idx) => {
    const used = new Set(avoid);
    let list: (PlannedExercise & { optional?: boolean })[] = [];
    for (const slot of day.slots) {
      const e = choose(slot, i.equipment, i.experience, used);
      if (!e) continue;
      used.add(e.id);
      let sets = slot.sets ?? e.default_sets;
      if (i.recovery === "low" && e.pattern !== "cardio") sets = Math.max(1, sets - 1);
      list.push({ exercise_id: e.id, sets, reps: slot.reps ?? e.default_reps, rest_s: e.rest_s, optional: slot.optional });
    }
    // Fit the time budget: drop optional slots from the end, then trim sets on the biggest items.
    while (estimateMinutes(list) > i.sessionMinutes && list.some((x) => x.optional)) {
      const k = list.map((x) => x.optional).lastIndexOf(true);
      list = list.filter((_, j) => j !== k);
    }
    let guard = 0;
    while (estimateMinutes(list) > i.sessionMinutes && guard++ < 20) {
      const big = list.reduce((a, b) => (b.sets > a.sets ? b : a));
      if (big.sets <= 2) break;
      big.sets -= 1;
    }
    const exercises = list.map(({ optional: _o, ...p }) => p);
    return {
      name: day.name,
      programme: prog.id,
      day_index: idx,
      focus: day.focus,
      exercises,
      estimated_minutes: estimateMinutes(exercises),
      active: true,
    };
  });
}

export function recommendProgramme(days: number, equipment: Equipment, experience: Experience): string {
  if (equipment !== "full_gym" && days >= 3) return "home-3";
  if (experience === "beginner" && days <= 2) return "beginner-2";
  if (days >= 5 && experience === "advanced" && equipment === "full_gym") return "hypertrophy-5";
  if (days >= 4) return "upperlower-4";
  return "fullbody-3";
}
