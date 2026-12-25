"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Activity, Bell, Check, Droplets, Dumbbell, Flame, Footprints, HeartPulse, Plus, Ruler, Scale, Target, TrendingDown, Waves } from "lucide-react";
import { useBody, useCoach, useDay } from "@/lib/derived";
import { useDailyLog, usePreferences, useTable } from "@/lib/hooks";
import { progressToward, weeklyRate } from "@/lib/calc";
import { fmt, fmtDate, signed, today, cn } from "@/lib/util";
import { Button, Card, CardTitle, EmptyState, GlassPill, IconButton, Metric, ProgressBar, SectionHeading, Skeleton, Trend } from "@/components/ui/primitives";
import { LineChart, MiniRing } from "@/components/ui/charts";
import { ActivitySheet, MeasurementSheet, WeightSheet } from "@/components/log-sheets";
import { InsightCard } from "@/components/insight-card";
import { QUICK_LINKS } from "@/components/shell";
import { EXERCISE_BY_ID } from "@/lib/data/exercises";

const CHECKLIST: { key: string; label: string }[] = [
  { key: "workout", label: "Completed workout" },
  { key: "protein", label: "Hit protein target" },
  { key: "calories", label: "Stayed within calorie target" },
  { key: "steps", label: "Completed daily steps" },
  { key: "water", label: "Drank enough water" },
  { key: "recovery", label: "Recovery activity (stretch, walk, breathing)" },
  { key: "pelvic", label: "Pelvic-floor exercises (if scheduled)" },
];

export default function Home() {
  const body = useBody();
  const day = useDay();
  const coach = useCoach();
  const { prefs } = usePreferences();
  const { log, save: saveLog } = useDailyLog();
  const workouts = useTable("workouts");
  const sessions = useTable("workout_sessions");
  const wellness = useTable("wellness_entries");
  const [sheet, setSheet] = useState<null | "weight" | "measure" | "steps">(null);
  const { profile, targets, goals } = body;

  const rate = useMemo(() => weeklyRate(body.weights.map((w) => ({ date: w.date, value: w.weight_kg })), today()), [body.weights]);
  const progress = progressToward(body.start, body.sevenDayAvg ?? body.current, goals.target_weight_kg);
  const nextWorkout = useMemo(() => {
    const active = workouts.rows.filter((w) => w.active).sort((a, b) => a.day_index - b.day_index);
    if (!active.length) return null;
    const done = sessions.rows.filter((s) => s.status === "completed" && s.workout_id).sort((a, b) => a.started_at.localeCompare(b.started_at));
    const last = done.at(-1);
    const lastIdx = last ? active.findIndex((w) => w.id === last.workout_id) : -1;
    return active[(lastIdx + 1) % active.length];
  }, [workouts.rows, sessions.rows]);
  const streak = useMemo(() => {
    const weeks = new Set(sessions.rows.filter((s) => s.status === "completed").map((s) => weekKey(s.date)));
    let n = 0;
    let d = new Date();
    if (!weeks.has(weekKey(today(d)))) d = new Date(d.getTime() - 7 * 86400000);
    while (weeks.has(weekKey(today(d)))) {
      n++;
      d = new Date(d.getTime() - 7 * 86400000);
    }
    return n;
  }, [sessions.rows]);

  const auto: Record<string, boolean> = {
    workout: day.workoutDone,
    protein: day.protein >= targets.protein_g * 0.9,
    calories: day.kcal > 0 && day.kcal <= targets.calories * 1.05,
    steps: (day.steps ?? 0) >= goals.daily_steps,
    water: day.water >= targets.water_ml,
  };
  const checked = (k: string) => (log?.checklist?.[k] ?? auto[k]) === true;
  const toggle = (k: string) => saveLog({ checklist: { ...(log?.checklist ?? {}), [k]: !checked(k) } });
  const doneCount = CHECKLIST.filter((c) => checked(c.key)).length;

  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  })();
  const motivation = MOTIVATION[new Date().getDate() % MOTIVATION.length];
  const latestWell = [...wellness.rows].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const publicInsights = coach.insights.filter((i) => !i.private).slice(0, 2);

  return (
    <div className="space-y-5 pt-4 lg:pt-0">
      {/* Header */}
      <header className="flex items-center gap-3">
        <Link href="/profile" className="grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-[#1d3fa0] text-xl font-semibold ring-2 ring-white/10" aria-label="Profile">
          {(profile.first_name || "V").slice(0, 1).toUpperCase()}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-ink-2">{greeting} · {fmtDate(today(), { weekday: "long", day: "numeric", month: "long" })}</p>
          <p className="truncate text-[22px] font-medium tracking-tight">{profile.first_name || "Welcome back"}</p>
        </div>
        <IconButton icon={Bell} label="Reminders" href="/profile/notifications" />
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        {/* Hero */}
        <section className="relative min-h-[430px] overflow-hidden rounded-[30px] border border-line bg-black lg:row-span-2 lg:min-h-[540px]">
          <Image src="/img/hero-physique.webp" alt="" fill priority sizes="(min-width:1024px) 600px, 100vw" className="object-cover object-[65%_20%] opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
          <div className="relative flex h-full flex-col p-6 lg:p-8">
            <h1 className="max-w-[16rem] text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] lg:max-w-sm lg:text-[44px]">
              Stay Healthy.
              <br />
              Build <span className="mt-1 inline-block rounded-[18px] bg-blue px-3 pb-1">Strength.</span>
              <br />
              Own Your Progress.
            </h1>
            <p className="mt-3 max-w-[15rem] text-[13px] text-ink-2">{motivation}</p>
            <div className="mt-auto flex flex-col items-start gap-3 pt-8">
              <GlassPill icon={Flame} label="kcal today" value={day.kcal ? fmt(day.kcal, 0) : undefined} />
              <GlassPill icon={HeartPulse} label="resting bpm" value={day.restingHr ? String(day.restingHr) : undefined} className="ml-8" />
              <GlassPill icon={Footprints} label="steps" value={day.steps ? day.steps.toLocaleString("en-ZA") : undefined} />
              <GlassPill icon={Activity} label="active min" value={day.activeMin ? String(day.activeMin) : undefined} className="ml-8" />
            </div>
          </div>
        </section>

        {/* Transformation */}
        <Card elevated className="lg:p-6">
          <CardTitle icon={TrendingDown} title="Your Transformation" sub="Weight and waist, 7-day trend" href="/body" />
          {body.loading ? (
            <Skeleton className="h-48" />
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <Metric value={fmt(body.current)} unit="kg" label={body.sevenDayAvg ? `7-day average ${fmt(body.sevenDayAvg)} kg` : "Current weight"} size="xl" />
                <div className="text-right">
                  <Trend value={body.current - body.start} unit=" kg" />
                  <p className="text-[12px] text-ink-3">since start</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                <Mini label="Start" value={fmt(body.start)} unit="kg" />
                <Mini label="Target" value={fmt(goals.target_weight_kg)} unit="kg" />
                <Mini label="Waist" value={fmt(body.latestWaist)} unit="cm" />
                <Mini label="This week" value={rate === null ? "–" : signed(rate)} unit={rate === null ? "" : "kg"} />
              </div>
              <div className="mt-5">
                <ProgressBar value={progress * 100} max={100} label={`Progress to ${fmt(goals.target_weight_kg, 0)} kg`} showValue={`${Math.round(progress * 100)}%`} />
              </div>
              <div className="mt-5">
                {body.weights.length >= 2 ? (
                  <LineChart series={body.weights.map((w) => ({ date: w.date, value: w.weight_kg }))} secondary={{ points: body.avgSeries, label: "7-day average" }} unit=" kg" />
                ) : (
                  <p className="rounded-2xl bg-white/[0.03] p-4 text-center text-[13px] text-ink-3">Log your weight on a second day to see your trend chart.</p>
                )}
              </div>
              <div className="mt-4 flex gap-2">
                <Button size="sm" icon={Scale} onClick={() => setSheet("weight")}>Log weight</Button>
                <Button size="sm" variant="secondary" icon={Ruler} onClick={() => setSheet("measure")}>Measurements</Button>
              </div>
            </>
          )}
        </Card>

        {/* Daily performance */}
        <Card>
          <CardTitle icon={Target} title="Daily Performance" sub="Today, from what you've logged" />
          <div className="flex items-center gap-5">
            <MiniRing value={day.kcal} max={targets.calories} size={96} label="Calories">
              <div className="text-center">
                <p className="num text-lg font-semibold leading-none">{fmt(day.kcal, 0)}</p>
                <p className="text-[10px] text-ink-3">/ {fmt(targets.calories, 0)}</p>
              </div>
            </MiniRing>
            <div className="flex-1 space-y-3">
              <ProgressBar value={day.protein} max={targets.protein_g} label="Protein" showValue={`${fmt(day.protein, 0)} / ${targets.protein_g} g`} tone={day.protein >= targets.protein_g ? "success" : "blue"} />
              <ProgressBar value={day.water} max={targets.water_ml} label="Water" showValue={`${(day.water / 1000).toFixed(1)} / ${(targets.water_ml / 1000).toFixed(1)} L`} tone={day.water >= targets.water_ml ? "success" : "blue"} />
              <ProgressBar value={day.steps ?? 0} max={goals.daily_steps} label="Steps" showValue={`${(day.steps ?? 0).toLocaleString("en-ZA")} / ${goals.daily_steps.toLocaleString("en-ZA")}`} tone={(day.steps ?? 0) >= goals.daily_steps ? "success" : "blue"} />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" icon={Droplets} onClick={() => saveLog({ water_ml: day.water + 250 })}>+250 ml</Button>
            <Button size="sm" variant="secondary" icon={Footprints} onClick={() => setSheet("steps")}>Log steps</Button>
            <Link href="/nutrition" className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-sm hover:bg-white/5"><Plus size={16} /> Meal</Link>
          </div>
        </Card>
      </div>

      {publicInsights.length > 0 && (
        <section>
          <SectionHeading title="Coach" action="Weekly report" href="/analytics#report" />
          <div className="grid gap-3 lg:grid-cols-2">
            {publicInsights.map((i) => (
              <InsightCard key={i.id} insight={i} />
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Training overview */}
        <Card>
          <CardTitle icon={Dumbbell} title="Today's Training" sub={streak ? `${streak}-week training streak` : "Start your streak this week"} href="/training" />
          {nextWorkout ? (
            <>
              <p className="text-2xl font-semibold tracking-tight">{nextWorkout.name}</p>
              <p className="text-[13px] text-ink-3">{nextWorkout.focus} · about {nextWorkout.estimated_minutes} min · {nextWorkout.exercises.length} exercises</p>
              <ul className="mt-4 space-y-2">
                {nextWorkout.exercises.slice(0, 4).map((e) => (
                  <li key={e.exercise_id} className="flex justify-between text-[14px]">
                    <span className="text-ink-2">{EXERCISE_BY_ID.get(e.exercise_id)?.name}</span>
                    <span className="num text-ink-3">{e.sets} × {e.reps}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                {day.workoutDone ? (
                  <p className="flex items-center gap-2 text-sm text-success"><Check size={18} /> Workout completed today</p>
                ) : (
                  <Link href={`/training/session?workout=${nextWorkout.id}`} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-blue font-medium hover:bg-blue-hi">Start workout</Link>
                )}
              </div>
            </>
          ) : (
            <EmptyState icon={Dumbbell} title="No plan yet" body="Generate a programme that fits your equipment and time." action={<Link href="/training" className="text-blue-hi">Set up training →</Link>} />
          )}
        </Card>

        {/* Checklist */}
        <Card>
          <CardTitle icon={Check} title="Daily Checklist" sub={`${doneCount} of ${CHECKLIST.length} done`} />
          <ul className="space-y-1">
            {CHECKLIST.filter((c) => c.key !== "pelvic" || prefs.performance_enabled).map((c) => (
              <li key={c.key}>
                <button onClick={() => toggle(c.key)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left hover:bg-white/[0.03]" aria-pressed={checked(c.key)}>
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border transition", checked(c.key) ? "border-transparent bg-success text-black" : "border-white/20")}>{checked(c.key) && <Check size={15} strokeWidth={3} />}</span>
                  <span className={cn("text-[15px]", checked(c.key) ? "text-ink-2 line-through decoration-ink-3" : "")}>{c.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {prefs.performance_enabled && prefs.show_wellness_on_home && (
        <Card>
          <CardTitle icon={Waves} title="Men's Wellness" sub="Private, shown because you allowed it" href="/performance" />
          {latestWell ? (
            <div className="grid grid-cols-3 gap-3 text-center lg:grid-cols-6">
              <Mini label="Libido" value={fmt(latestWell.libido, 0)} unit="/5" />
              <Mini label="Erection" value={fmt(latestWell.erection_quality, 0)} unit="/5" />
              <Mini label="Mornings" value={fmt(latestWell.morning_erections, 0)} unit="/7" />
              <Mini label="Energy" value={fmt(latestWell.energy, 0)} unit="/5" />
              <Mini label="Sleep" value={fmt(latestWell.sleep, 0)} unit="/5" />
              <Mini label="Confidence" value={fmt(latestWell.confidence, 0)} unit="/5" />
            </div>
          ) : (
            <p className="text-sm text-ink-3">No check-ins yet.</p>
          )}
        </Card>
      )}

      {/* Quick links (mobile) */}
      <nav aria-label="More" className="grid grid-cols-4 gap-3 lg:hidden">
        {QUICK_LINKS.map((q) => (
          <Link key={q.href} href={q.href} className="card flex flex-col items-center gap-2 py-4 text-[12px] text-ink-2 hover:text-ink">
            <q.icon size={22} strokeWidth={1.75} />
            {q.label}
          </Link>
        ))}
      </nav>

      <WeightSheet open={sheet === "weight"} onClose={() => setSheet(null)} />
      <MeasurementSheet open={sheet === "measure"} onClose={() => setSheet(null)} />
      <ActivitySheet open={sheet === "steps"} onClose={() => setSheet(null)} />
    </div>
  );
}

function Mini({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] px-1 py-2.5">
      <p className="num text-[17px] font-semibold leading-tight">
        {value}
        <span className="ml-0.5 text-[11px] font-normal text-ink-3">{value === "–" ? "" : unit}</span>
      </p>
      <p className="text-[11px] text-ink-3">{label}</p>
    </div>
  );
}

function weekKey(date: string) {
  const d = new Date(date + "T12:00:00");
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}

const MOTIVATION = [
  "Small, consistent days beat perfect ones.",
  "Your waist tells the story the scale can't.",
  "Protein first, every meal.",
  "Walk after meals. It adds up.",
  "Sleep is part of the programme.",
  "Strength kept is muscle kept.",
  "Progress, not perfection.",
];
