"use client";

import { tapFeedback } from "@/lib/native";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown, Info, Pause, Play, Square, Timer, X } from "lucide-react";
import type { WorkoutSession, WorkoutSet } from "@/lib/types";
import { useNow, useTable } from "@/lib/hooks";
import { EXERCISE_BY_ID } from "@/lib/data/exercises";
import { isTimed, lastPerformance, sessionDurationMs, suggestLoad } from "@/lib/training";
import { insertRow } from "@/lib/store";
import { fmtDuration, today, cn } from "@/lib/util";
import { Button, Card, IconButton, Notice, Rating, Toggle } from "@/components/ui/primitives";
import { Ring } from "@/components/ui/charts";
import { Sheet, useConfirm, useToast } from "@/components/ui/sheet";
import { Splash } from "@/components/auth";

export default function SessionPage() {
  return (
    <Suspense fallback={<Splash />}>
      <Session />
    </Suspense>
  );
}

const pauseKey = (id: string) => `vitality:paused:${id}`;

function Session() {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const workouts = useTable("workouts");
  const sessions = useTable("workout_sessions");
  const sets = useTable("workout_sets");
  const now = useNow(1000);
  const creating = useRef(false);
  const [finish, setFinish] = useState(false);
  const [rest, setRest] = useState<{ until: number; total: number } | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const sessionId = params.get("session");
  const workoutId = params.get("workout");
  const session = sessionId ? sessions.rows.find((s) => s.id === sessionId) : undefined;
  const workout = workouts.rows.find((w) => w.id === (session?.workout_id ?? workoutId));
  const existingLive = sessions.rows.find((s) => s.status === "active" || s.status === "paused");

  // If another session is live, resume it instead of starting a second one.
  useEffect(() => {
    if (!sessionId && existingLive && !sessions.loading) router.replace(`/training/session?session=${existingLive.id}`);
  }, [sessionId, existingLive, sessions.loading, router]);

  const start = async () => {
    if (!workout || creating.current) return;
    creating.current = true;
    const s = await sessions.insert({ workout_id: workout.id, name: workout.name, started_at: new Date().toISOString(), ended_at: null, paused_ms: 0, status: "active", pain_reported: false, recovery_rating: null, date: today() });
    router.replace(`/training/session?session=${s.id}`);
  };

  const pausedAt = session?.status === "paused" ? Number(localStorage.getItem(pauseKey(session.id))) || Date.now() : null;
  const elapsed = session ? sessionDurationMs(session, now, pausedAt) : 0;
  const mySets = useMemo(() => (session ? sets.rows.filter((s) => s.session_id === session.id) : []), [sets.rows, session]);
  const total = workout?.exercises.reduce((a, e) => a + e.sets, 0) ?? 0;
  const done = mySets.filter((s) => s.completed).length;
  const currentIdx = workout ? workout.exercises.findIndex((pe) => mySets.filter((s) => s.exercise_id === pe.exercise_id && s.completed).length < pe.sets) : -1;
  const current = workout && currentIdx >= 0 ? EXERCISE_BY_ID.get(workout.exercises[currentIdx].exercise_id) : null;

  useEffect(() => {
    if (current && open === null) setOpen(current.id);
  }, [current, open]);

  const togglePause = async () => {
    if (!session) return;
    if (session.status === "active") {
      localStorage.setItem(pauseKey(session.id), String(Date.now()));
      await sessions.update(session.id, { status: "paused" });
    } else {
      const at = Number(localStorage.getItem(pauseKey(session.id))) || Date.now();
      localStorage.removeItem(pauseKey(session.id));
      await sessions.update(session.id, { status: "active", paused_ms: session.paused_ms + (Date.now() - at) });
    }
  };

  const cancel = async () => {
    if (!session) return router.push("/training");
    if (!(await confirm({ title: "Cancel workout?", body: "This session and its logged sets will be discarded.", confirm: "Discard", danger: true }))) return;
    for (const s of mySets) await sets.remove(s.id);
    await sessions.update(session.id, { status: "cancelled", ended_at: new Date().toISOString() });
    localStorage.removeItem(pauseKey(session.id));
    router.push("/training");
  };

  const restLeft = rest ? Math.max(0, Math.ceil((rest.until - now) / 1000)) : 0;
  useEffect(() => {
    if (rest && restLeft === 0) {
      setRest(null);
      if ("vibrate" in navigator) navigator.vibrate?.(200);
    }
  }, [rest, restLeft]);

  if (workouts.loading || sessions.loading) return <Splash />;
  if (!workout)
    return (
      <div className="py-16 text-center">
        <p className="text-lg">Workout not found.</p>
        <Button className="mt-4" onClick={() => router.push("/training")}>Back to training</Button>
      </div>
    );

  return (
    <div className="mx-auto max-w-2xl pb-40 pt-5">
      <div className="mb-4 flex items-center justify-between">
        <IconButton icon={X} label="Close" onClick={() => router.push("/training")} />
        <div className="text-center">
          <p className="text-[13px] text-ink-3">{workout.focus}</p>
          <h1 className="text-xl font-semibold">{workout.name}</h1>
        </div>
        <span className="w-12" />
      </div>

      <Card elevated className="rounded-[32px]">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/[0.07] px-3 py-1 text-[13px]">Exercise {String(Math.max(0, currentIdx) + 1).padStart(2, "0")} / {String(workout.exercises.length).padStart(2, "0")}</span>
          <span className="num text-[30px] font-medium">{fmtDuration(elapsed)}</span>
        </div>
        <div className="my-5 flex justify-center">
          <Ring value={done} max={total} outer={done / Math.max(1, total)} size={220} label="Sets completed">
            <div className="flex flex-col items-center px-6">
              <span className="max-w-[10rem] text-center text-[12px] uppercase leading-tight tracking-[0.12em] text-ink-2">{current?.name ?? "All sets done"}</span>
              <span className="num mt-1 text-[34px] font-semibold leading-none">{done}/{total}</span>
              <span className="text-[12px] text-ink-3">sets</span>
            </div>
          </Ring>
        </div>
        {!session ? (
          <Button size="lg" className="w-full" icon={Play} onClick={start}>Start workout</Button>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <Button variant="secondary" size="lg" icon={session.status === "paused" ? Play : Pause} onClick={togglePause}>{session.status === "paused" ? "Resume" : "Pause"}</Button>
            <Button size="lg" icon={Check} onClick={() => setFinish(true)}>Finish</Button>
            <Button variant="ghost" size="lg" icon={Square} onClick={cancel}>Cancel</Button>
          </div>
        )}
        {session?.status === "paused" && <p className="mt-3 text-center text-sm text-warning">Paused. The timer has stopped.</p>}
      </Card>

      <div className="mt-5 space-y-3">
        {workout.exercises.map((pe, k) => {
          const ex = EXERCISE_BY_ID.get(pe.exercise_id);
          if (!ex) return null;
          return (
            <ExerciseBlock
              key={pe.exercise_id + k}
              session={session}
              planned={pe}
              open={open === ex.id}
              onToggle={() => setOpen(open === ex.id ? "" : ex.id)}
              allSets={sets.rows}
              sessions={sessions.rows}
              mySets={mySets.filter((s) => s.exercise_id === ex.id)}
              onSetDone={(r) => r > 0 && setRest({ until: Date.now() + r * 1000, total: r })}
              needStart={() => toast("Tap Start workout first", "err")}
            />
          );
        })}
      </div>

      {rest && (
        <div className="glass fixed inset-x-4 bottom-6 z-50 bg-[#16181c]/95 mx-auto flex max-w-md items-center gap-4 rounded-[24px] p-4 lg:bottom-8">
          <Timer className="text-blue-hi" />
          <div className="flex-1">
            <p className="text-[13px] text-ink-2">Rest</p>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-blue transition-all" style={{ width: `${(restLeft / rest.total) * 100}%` }} /></div>
          </div>
          <span className="num text-2xl font-semibold">{Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, "0")}</span>
          <Button size="sm" variant="secondary" onClick={() => setRest({ until: rest.until + 30000, total: rest.total + 30 })}>+30s</Button>
          <Button size="sm" variant="ghost" onClick={() => setRest(null)}>Skip</Button>
        </div>
      )}

      {session && <FinishSheet open={finish} onClose={() => setFinish(false)} session={session} done={done} total={total} cardioMinutes={workout.exercises.filter((e) => EXERCISE_BY_ID.get(e.exercise_id)?.pattern === "cardio").reduce((a, e) => a + (mySets.filter((s) => s.exercise_id === e.exercise_id && s.completed).reduce((x, s) => x + s.reps, 0)), 0)} />}
    </div>
  );
}

function ExerciseBlock({ session, planned, open, onToggle, allSets, sessions, mySets, onSetDone, needStart }: {
  session: WorkoutSession | undefined;
  planned: { exercise_id: string; sets: number; reps: string; rest_s: number };
  open: boolean;
  onToggle: () => void;
  allSets: WorkoutSet[];
  sessions: WorkoutSession[];
  mySets: WorkoutSet[];
  onSetDone: (restS: number) => void;
  needStart: () => void;
}) {
  const ex = EXERCISE_BY_ID.get(planned.exercise_id)!;
  const tbl = useTable("workout_sets");
  const last = useMemo(() => lastPerformance(ex.id, allSets, sessions, session?.id), [ex.id, allSets, sessions, session?.id]);
  const sug = useMemo(() => suggestLoad(ex, planned.reps, last), [ex, planned.reps, last]);
  const timed = isTimed(ex);
  const cardio = ex.pattern === "cardio";
  const defaultReps = cardio && planned.sets > 1 ? 2 : parseInt(planned.reps, 10) || 10; // intervals: minutes per round
  const [draft, setDraft] = useState<Record<number, { w: string; r: string }>>({});
  const doneCount = mySets.filter((s) => s.completed).length;

  const val = (i: number) => {
    const saved = mySets.find((s) => s.set_index === i);
    const d = draft[i];
    return {
      w: d?.w ?? (saved ? String(saved.weight_kg) : sug.weight !== null && !timed ? String(sug.weight) : last?.sets[i]?.weight_kg ? String(last.sets[i].weight_kg) : ""),
      r: d?.r ?? (saved ? String(saved.reps) : String(cardio ? defaultReps : last?.sets[i]?.reps ?? defaultReps)),
      saved,
    };
  };

  const tick = async (i: number) => {
    if (!session) return needStart();
    const v = val(i);
    if (v.saved) {
      await tbl.remove(v.saved.id);
      return;
    }
    const w = Number(v.w || 0);
    const r = Number(v.r);
    if (!(r > 0 && r <= 300) || w < 0 || w > 500) return;
    await insertRow("workout_sets", { session_id: session.id, exercise_id: ex.id, set_index: i, weight_kg: w, reps: r, completed: true, rpe: null, date: session.date });
    void tapFeedback();
    onSetDone(i < planned.sets - 1 ? planned.rest_s : 0);
  };

  const updateSaved = async (i: number, field: "w" | "r", value: string) => {
    setDraft((d) => ({ ...d, [i]: { ...val(i), ...d[i], [field]: value } }));
    const s = mySets.find((x) => x.set_index === i);
    const n = Number(value);
    if (s && value !== "" && n >= 0) await tbl.update(s.id, field === "w" ? { weight_kg: n } : { reps: n });
  };

  return (
    <Card className={cn("p-0 transition", doneCount >= planned.sets && "opacity-70")}>
      <button onClick={onToggle} className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={open}>
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full border text-sm font-semibold", doneCount >= planned.sets ? "border-transparent bg-success text-black" : "border-line")}>{doneCount >= planned.sets ? <Check size={18} /> : `${doneCount}/${planned.sets}`}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-medium">{ex.name}</span>
          <span className="block text-[12px] text-ink-3">{planned.sets} × {planned.reps} · rest {planned.rest_s ? `${Math.round(planned.rest_s / 60 * 10) / 10} min` : "–"} · {ex.muscles.join(", ")}</span>
        </span>
        <ChevronDown size={18} className={cn("text-ink-3 transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="border-t border-line px-4 pb-4 pt-3">
          {last && <p className="mb-2 text-[12px] text-ink-3">Last time: {last.sets.map((s) => (timed ? `${s.reps}` : `${s.weight_kg}×${s.reps}`)).join(", ")}</p>}
          {!timed && <p className="mb-3 text-[12px] text-blue-hi">{sug.reason}</p>}
          <div className="mb-2 grid grid-cols-[32px_1fr_1fr_48px] gap-2 text-[11px] uppercase tracking-wider text-ink-3">
            <span>Set</span><span>{cardio ? "" : "kg"}</span><span>{cardio ? "Minutes" : timed ? "Secs / reps" : "Reps"}</span><span />
          </div>
          {Array.from({ length: planned.sets }, (_, i) => {
            const v = val(i);
            return (
              <div key={i} className="mb-2 grid grid-cols-[32px_1fr_1fr_48px] items-center gap-2">
                <span className="num text-center text-ink-2">{i + 1}</span>
                {cardio ? <span /> : (
                  <input type="number" inputMode="decimal" step="0.5" value={v.w} onChange={(e) => (v.saved ? updateSaved(i, "w", e.target.value) : setDraft((d) => ({ ...d, [i]: { ...v, ...d[i], w: e.target.value } })))} placeholder={timed ? "BW" : "kg"} aria-label={`Set ${i + 1} weight`} className="num h-11 rounded-xl border border-line bg-bg-2 px-3 text-center" />
                )}
                <input type="number" inputMode="numeric" value={v.r} onChange={(e) => (v.saved ? updateSaved(i, "r", e.target.value) : setDraft((d) => ({ ...d, [i]: { ...v, ...d[i], r: e.target.value } })))} aria-label={`Set ${i + 1} reps`} className="num h-11 rounded-xl border border-line bg-bg-2 px-3 text-center" />
                <button onClick={() => tick(i)} aria-label={v.saved ? `Undo set ${i + 1}` : `Complete set ${i + 1}`} aria-pressed={!!v.saved} className={cn("grid size-11 place-items-center rounded-xl border transition", v.saved ? "border-transparent bg-blue text-white" : "border-line text-ink-3 hover:text-ink")}>
                  <Check size={18} />
                </button>
              </div>
            );
          })}
          <details className="mt-3 text-[13px] text-ink-2">
            <summary className="flex cursor-pointer items-center gap-1.5 text-ink-3"><Info size={14} /> How to do it</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5">{ex.instructions.map((s) => <li key={s}>{s}</li>)}</ol>
            {ex.cue && <p className="mt-2 text-warning">{ex.cue}</p>}
          </details>
        </div>
      )}
    </Card>
  );
}

function FinishSheet({ open, onClose, session, done, total, cardioMinutes }: { open: boolean; onClose: () => void; session: WorkoutSession; done: number; total: number; cardioMinutes: number }) {
  const router = useRouter();
  const sessions = useTable("workout_sessions");
  const toast = useToast();
  const [pain, setPain] = useState(false);
  const [recovery, setRecovery] = useState<number | null>(3);
  const finish = async () => {
    const pausedAt = session.status === "paused" ? Number(localStorage.getItem(pauseKey(session.id))) || Date.now() : null;
    const extra = pausedAt ? Date.now() - pausedAt : 0;
    await sessions.update(session.id, { status: "completed", ended_at: new Date().toISOString(), paused_ms: session.paused_ms + extra, pain_reported: pain, recovery_rating: recovery });
    localStorage.removeItem(pauseKey(session.id));
    if (cardioMinutes > 0) await insertRow("activity_entries", { date: session.date, type: "other", steps: null, minutes: cardioMinutes, intensity: "zone2", kcal: null, resting_hr: null });
    toast("Workout complete 💪");
    router.push("/training");
  };
  return (
    <Sheet open={open} onClose={onClose} title="Finish workout?" footer={<Button size="lg" className="w-full" icon={Check} onClick={finish}>Confirm completion</Button>}>
      <div className="space-y-5">
        <p className="text-ink-2">You completed <b className="text-ink">{done} of {total}</b> planned sets.</p>
        {done < total && <Notice>Unfinished sets are fine. Next time the app will repeat these weights rather than increase them.</Notice>}
        <div className="card px-4">
          <Toggle checked={pain} onChange={setPain} label="I felt pain (not just effort)" desc="Weights won't be increased automatically after pain" />
        </div>
        <Rating label="How recovered did you feel?" value={recovery} onChange={setRecovery} low="Drained" high="Fresh" />
        {pain && <Notice tone="warning">If pain is sharp, persists or affects daily life, see a physiotherapist or doctor before training that movement again.</Notice>}
      </div>
    </Sheet>
  );
}
