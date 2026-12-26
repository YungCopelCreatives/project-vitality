"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Bell, BookOpen, Dumbbell, History, Pause, Play, RefreshCw, Trophy } from "lucide-react";
import { useProfile, useTable, useNow } from "@/lib/hooks";
import { EXERCISE_BY_ID, EQUIPMENT_LABEL } from "@/lib/data/exercises";
import { generatePlan, PROGRAMMES, recommendProgramme } from "@/lib/programmes";
import { personalRecords, sessionDurationMs } from "@/lib/training";
import { volume } from "@/lib/calc";
import { fmt, fmtDate, fmtDuration, cn } from "@/lib/util";
import type { Equipment, Experience } from "@/lib/types";
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Notice, SectionHeading, Select } from "@/components/ui/primitives";
import { Ring } from "@/components/ui/charts";
import { Sheet, useToast } from "@/components/ui/sheet";

export default function Training() {
  const { profile } = useProfile();
  const workouts = useTable("workouts");
  const sessions = useTable("workout_sessions");
  const sets = useTable("workout_sets");
  const now = useNow(1000);
  const [change, setChange] = useState(false);

  const plan = useMemo(() => workouts.rows.filter((w) => w.active).sort((a, b) => a.day_index - b.day_index), [workouts.rows]);
  const programme = PROGRAMMES.find((p) => p.id === plan[0]?.programme);
  const live = sessions.rows.find((s) => s.status === "active" || s.status === "paused");
  const completed = useMemo(() => sessions.rows.filter((s) => s.status === "completed").sort((a, b) => b.started_at.localeCompare(a.started_at)), [sessions.rows]);
  const next = useMemo(() => {
    if (!plan.length) return null;
    const last = completed.find((s) => s.workout_id && plan.some((w) => w.id === s.workout_id));
    const idx = last ? plan.findIndex((w) => w.id === last.workout_id) : -1;
    return plan[(idx + 1) % plan.length];
  }, [plan, completed]);
  const liveWorkout = live ? workouts.rows.find((w) => w.id === live.workout_id) : null;
  const liveSets = live ? sets.rows.filter((s) => s.session_id === live.id && s.completed) : [];
  const liveTotal = liveWorkout ? liveWorkout.exercises.reduce((a, e) => a + e.sets, 0) : 0;
  const shown = liveWorkout ?? next;
  const totalSets = shown ? shown.exercises.reduce((a, e) => a + e.sets, 0) : 0;
  const exIdx = liveWorkout ? Math.min(liveWorkout.exercises.length - 1, new Set(liveSets.map((s) => s.exercise_id)).size) : 0;
  const currentEx = shown ? EXERCISE_BY_ID.get(shown.exercises[exIdx]?.exercise_id ?? "") : null;
  const pausedAt = live?.status === "paused" ? Number(typeof window !== "undefined" ? localStorage.getItem(`vitality:paused:${live.id}`) : 0) || null : null;
  const prs = useMemo(() => [...personalRecords(sets.rows).entries()].sort((a, b) => b[1].e1rm - a[1].e1rm).slice(0, 6), [sets.rows]);

  return (
    <div className="-mx-5 lg:mx-0">
      {/* Hero photo */}
      <section className="relative h-[40dvh] min-h-[300px] overflow-hidden rounded-b-[36px] lg:h-[420px] lg:rounded-[32px]">
        <Image src="/img/exercise-run.webp" alt="" fill priority sizes="(min-width:1024px) 1100px, 100vw" className="object-cover object-[50%_55%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-bg" />
        <div className="pt-safe relative flex items-center justify-between px-5 pt-5 lg:px-6">
          <IconButton icon={ArrowLeft} label="Back to home" href="/" />
          <h1 className="text-[26px] font-semibold tracking-tight">Exercise</h1>
          <IconButton icon={Bell} label="Workout reminders" href="/profile/notifications" />
        </div>
      </section>

      <div className="relative z-10 -mt-24 px-5 lg:px-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          {/* Active/next workout card */}
          <Card elevated className="rounded-[32px] p-6">
            {shown ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-full border border-line"><Dumbbell size={20} /></span>
                    <div>
                      <p className="text-[17px] font-medium">{shown.name}</p>
                      <Badge>{live ? "Exercise " : "Exercises "}{String(live ? exIdx + 1 : shown.exercises.length).padStart(2, "0")}{live ? ` / ${String(shown.exercises.length).padStart(2, "0")}` : ""}</Badge>
                    </div>
                  </div>
                  <p className="num text-[28px] font-medium">{live ? fmtDuration(sessionDurationMs(live, now, pausedAt)) : `~${shown.estimated_minutes} min`}</p>
                </div>
                <div className="my-5 flex justify-center [&_svg]:max-w-full">
                  <Ring value={live ? liveSets.length : 0} max={live ? liveTotal : totalSets} outer={live ? liveSets.length / Math.max(1, liveTotal) : 0} size={196} label="Workout progress">
                    <div className="flex flex-col items-center">
                      <span className="mb-1.5 grid size-14 place-items-center rounded-full bg-blue shadow-[0_10px_30px_-8px_rgba(57,117,255,.9)]"><Dumbbell size={22} /></span>
                      <span className="line-clamp-2 max-w-[8.5rem] text-center text-[11px] uppercase leading-tight tracking-[0.12em] text-ink-2">{currentEx?.name ?? shown.focus}</span>
                      <span className="num text-[30px] font-semibold leading-tight">{live ? `${liveSets.length}/${liveTotal}` : totalSets}</span>
                      <span className="text-[12px] text-ink-3">sets</span>
                    </div>
                  </Ring>
                </div>
                <Link href={`/training/session?${live ? `session=${live.id}` : `workout=${shown.id}`}`} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-blue text-[17px] font-medium shadow-[0_12px_30px_-10px_rgba(57,117,255,.9)] hover:bg-blue-hi">
                  {live ? (live.status === "paused" ? <><Play size={20} /> Resume workout</> : <><Pause size={20} /> Continue workout</>) : <><Play size={20} /> Start workout</>}
                </Link>
              </>
            ) : (
              <EmptyState icon={Dumbbell} title="No training plan" body="Generate a plan from your equipment, experience, time and recovery." action={<Button onClick={() => setChange(true)}>Build my plan</Button>} />
            )}
          </Card>

          <div className="space-y-5">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] text-ink-3">Current programme</p>
                  <p className="text-xl font-semibold">{programme?.name ?? "None yet"}</p>
                  {profile && <p className="text-[13px] text-ink-3">{EQUIPMENT_LABEL[profile.equipment]} · {profile.session_minutes} min · {profile.experience}</p>}
                </div>
                <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => setChange(true)}>Change</Button>
              </div>
              {programme && <p className="mt-3 text-[13px] text-ink-2">{programme.summary}</p>}
            </Card>
            <div className="grid gap-3 sm:grid-cols-2">
              {plan.map((w) => (
                <Link key={w.id} href={`/training/session?workout=${w.id}`} className={cn("card block p-4 transition hover:bg-elevated", next?.id === w.id && "border-blue/40")}>
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{w.name}</p>
                    {next?.id === w.id && <Badge tone="blue">Up next</Badge>}
                  </div>
                  <p className="text-[12px] text-ink-3">{w.focus} · ~{w.estimated_minutes} min</p>
                  <ul className="mt-2 space-y-0.5 text-[13px] text-ink-2">
                    {w.exercises.map((e) => <li key={e.exercise_id} className="flex justify-between gap-2"><span className="truncate">{EXERCISE_BY_ID.get(e.exercise_id)?.name}</span><span className="num shrink-0 text-ink-3">{e.sets}×{e.reps}</span></li>)}
                  </ul>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-2 grid gap-5 lg:grid-cols-2">
          <section>
            <SectionHeading title="Personal records" sub="Best estimated 1-rep max" />
            <Card>
              {prs.length === 0 ? <EmptyState icon={Trophy} title="No records yet" body="Complete sets with weights to track your PRs." /> : (
                <ul className="divide-y divide-line">
                  {prs.map(([id, r]) => (
                    <li key={id} className="flex items-center justify-between py-3">
                      <span><span className="block text-[15px]">{EXERCISE_BY_ID.get(id)?.name ?? id}</span><span className="text-xs text-ink-3">{r.weight} kg × {r.reps} · {fmtDate(r.date)}</span></span>
                      <span className="num text-lg font-semibold">{fmt(r.e1rm, 0)} <span className="text-xs font-normal text-ink-3">kg</span></span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>
          <section>
            <SectionHeading title="Workout history" action="Exercise library" href="/training/exercises" />
            <Card>
              {completed.length === 0 ? <EmptyState icon={History} title="No workouts yet" body="Finished sessions appear here with duration and volume." /> : (
                <ul className="max-h-96 divide-y divide-line overflow-y-auto">
                  {completed.slice(0, 30).map((s) => {
                    const v = volume(sets.rows.filter((x) => x.session_id === s.id));
                    return (
                      <li key={s.id} className="flex items-center justify-between py-3">
                        <span><span className="block text-[15px]">{s.name}{s.pain_reported && <span className="ml-2 text-xs text-warning">pain noted</span>}</span><span className="text-xs text-ink-3">{fmtDate(s.date, { weekday: "short", day: "numeric", month: "short" })} · {fmtDuration(sessionDurationMs(s)).slice(0, 5)} h</span></span>
                        <span className="num text-[14px] text-ink-2">{v ? `${fmt(v / 1000, 1)} t volume` : "cardio"}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </section>
        </div>
        <Link href="/training/exercises" className="mt-5 flex items-center justify-center gap-2 text-sm text-ink-2 hover:text-ink"><BookOpen size={16} /> Browse the exercise library</Link>
      </div>
      <ChangeProgramme open={change} onClose={() => setChange(false)} />
    </div>
  );
}

function ChangeProgramme({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, save } = useProfile();
  const workouts = useTable("workouts");
  const toast = useToast();
  const [equipment, setEquipment] = useState<Equipment>(profile?.equipment ?? "full_gym");
  const [experience, setExperience] = useState<Experience>(profile?.experience ?? "intermediate");
  const [minutes, setMinutes] = useState(String(profile?.session_minutes ?? 60));
  const [days, setDays] = useState(String(profile?.training_days ?? 4));
  const [recovery, setRecovery] = useState<"good" | "ok" | "low">("good");
  const [prog, setProg] = useState<string>("auto");
  const [busy, setBusy] = useState(false);
  const rec = recommendProgramme(Number(days) || 3, equipment, experience);
  const chosen = prog === "auto" ? rec : prog;

  const go = async () => {
    const m = Number(minutes);
    if (!(m >= 15 && m <= 150)) return toast("Session time must be 15–150 minutes.", "err");
    setBusy(true);
    try {
      for (const w of workouts.rows.filter((x) => x.active)) await workouts.update(w.id, { active: false });
      const plan = generatePlan({ programmeId: chosen, equipment, experience, sessionMinutes: m, recovery, injuries: profile?.injuries });
      for (const w of plan) await workouts.insert(w);
      await save({ equipment, experience, session_minutes: m, training_days: Number(days) || 3 });
      toast("New plan generated");
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Generate workouts" footer={<Button size="lg" className="w-full" disabled={busy} onClick={go}>{busy ? "Generating…" : "Generate plan"}</Button>}>
      <div className="space-y-4">
        <Field label="Equipment">
          <Select value={equipment} onChange={(e) => setEquipment(e.target.value as Equipment)}>
            {Object.entries(EQUIPMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Experience">
          <Select value={experience} onChange={(e) => setExperience(e.target.value as Experience)}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Days per week"><Input type="number" min={1} max={6} value={days} onChange={(e) => setDays(e.target.value)} /></Field>
          <Field label="Minutes per session"><Input type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} suffix="min" /></Field>
        </div>
        <Field label="How is your recovery right now?" hint="Low recovery removes a set per exercise and skips intervals.">
          <Select value={recovery} onChange={(e) => setRecovery(e.target.value as typeof recovery)}>
            <option value="good">Good: sleeping well, not sore</option>
            <option value="ok">OK</option>
            <option value="low">Low: poor sleep, very sore or stressed</option>
          </Select>
        </Field>
        <Field label="Programme">
          <Select value={prog} onChange={(e) => setProg(e.target.value)}>
            <option value="auto">Recommended: {PROGRAMMES.find((p) => p.id === rec)?.name}</option>
            {PROGRAMMES.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.days} days)</option>)}
          </Select>
        </Field>
        <Notice>{PROGRAMMES.find((p) => p.id === chosen)?.summary}</Notice>
      </div>
    </Sheet>
  );
}
