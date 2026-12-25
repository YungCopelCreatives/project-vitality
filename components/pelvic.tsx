"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { PelvicFloorSession } from "@/lib/types";
import { insertRow } from "@/lib/store";
import { today, cn } from "@/lib/util";
import { Button, Notice, Toggle } from "./ui/primitives";
import { Sheet, useToast } from "./ui/sheet";

type Phase = { label: string; cue: string; s: number; kind: "squeeze" | "relax" | "breathe" };

function build(routine: PelvicFloorSession["routine"]): Phase[] {
  const warm: Phase[] = Array.from({ length: 3 }, () => [
    { label: "Breathe in", cue: "Let your belly and pelvic floor soften", s: 4, kind: "breathe" as const },
    { label: "Breathe out", cue: "Slow and relaxed", s: 6, kind: "breathe" as const },
  ]).flat();
  if (routine === "relaxation")
    return Array.from({ length: 8 }, () => [
      { label: "Breathe in", cue: "Feel the pelvic floor gently drop and widen", s: 4, kind: "breathe" as const },
      { label: "Breathe out", cue: "Let go completely. No squeezing", s: 7, kind: "relax" as const },
    ]).flat();
  const reps = 10;
  const hold = routine === "beginner" ? 3 : 5;
  const rest = routine === "beginner" ? 6 : 8;
  const main = Array.from({ length: reps }, (_, k) => [
    { label: `Lift ${k + 1}/${reps}`, cue: "Gentle squeeze and lift. Keep breathing, glutes relaxed", s: hold, kind: "squeeze" as const },
    { label: "Relax fully", cue: "Let it all go. Relaxing is half the exercise", s: rest, kind: "relax" as const },
  ]).flat();
  const flicks: Phase[] = routine === "intermediate" ? Array.from({ length: 8 }, (_, k) => [
    { label: `Quick lift ${k + 1}/8`, cue: "Quick, light contraction", s: 1, kind: "squeeze" as const },
    { label: "Release", cue: "Fully relax", s: 3, kind: "relax" as const },
  ]).flat() : [];
  return [...warm, ...main, ...flicks, ...warm.slice(0, 2)];
}

export function PelvicPlayer({ open, onClose, routine }: { open: boolean; onClose: () => void; routine: PelvicFloorSession["routine"] }) {
  const phases = useMemo(() => build(routine), [routine]);
  const totalS = phases.reduce((a, p) => a + p.s, 0);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(phases[0].s);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [discomfort, setDiscomfort] = useState(false);
  const toast = useToast();
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (open) {
      setI(0);
      setLeft(phases[0].s);
      setRunning(false);
      setDone(false);
      setDiscomfort(false);
    }
  }, [open, phases]);

  useEffect(() => {
    if (!running) return;
    tick.current = setInterval(() => {
      setLeft((l) => {
        if (l > 1) return l - 1;
        setI((k) => {
          if (k + 1 >= phases.length) {
            setRunning(false);
            setDone(true);
            return k;
          }
          setLeft(phases[k + 1].s);
          return k + 1;
        });
        return 0;
      });
    }, 1000);
    return () => {
      if (tick.current) clearInterval(tick.current);
    };
  }, [running, phases]);

  const p = phases[i];
  const elapsed = phases.slice(0, i).reduce((a, x) => a + x.s, 0) + (p.s - left);
  const save = async () => {
    await insertRow("pelvic_floor_sessions", { date: today(), routine, minutes: Math.max(1, Math.round(elapsed / 60)), discomfort });
    toast(discomfort ? "Saved. Please pause these exercises." : "Session saved");
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} title={routine === "relaxation" ? "Relaxation and breathing" : routine === "beginner" ? "Pelvic floor: beginner" : "Pelvic floor: intermediate"}>
      <div className="space-y-5 pb-2">
        {!done ? (
          <>
            <div className="flex flex-col items-center py-4">
              <div className="relative grid size-52 place-items-center">
                <span
                  className={cn("absolute inset-0 rounded-full transition-transform ease-in-out", p.kind === "squeeze" ? "bg-blue/30" : p.kind === "breathe" ? "bg-white/[0.06]" : "bg-success/10")}
                  style={{ transform: `scale(${running ? (p.kind === "squeeze" ? 0.7 : p.label.startsWith("Breathe in") ? 1 : 0.85) : 0.85})`, transitionDuration: `${p.s}s` }}
                />
                <div className="relative text-center">
                  <p className="text-lg font-semibold">{p.label}</p>
                  <p className="num text-5xl font-semibold">{left}</p>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-center text-[14px] text-ink-2">{p.cue}</p>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10"><div className="h-full bg-blue transition-all" style={{ width: `${(elapsed / totalS) * 100}%` }} /></div>
            </div>
            <div className="flex gap-2">
              <Button size="lg" className="flex-1" icon={running ? Pause : Play} onClick={() => setRunning(!running)}>{running ? "Pause" : i === 0 && left === phases[0].s ? "Begin" : "Resume"}</Button>
              <Button size="lg" variant="secondary" icon={RotateCcw} aria-label="Restart" onClick={() => { setI(0); setLeft(phases[0].s); setRunning(false); }} />
              <Button size="lg" variant="ghost" onClick={() => { setRunning(false); setDone(true); }}>End</Button>
            </div>
            <Notice tone="warning">Stop if you feel pain or pelvic discomfort. Don&apos;t hold your breath or clench your buttocks, thighs or abs.</Notice>
          </>
        ) : (
          <>
            <p className="text-ink-2">Nice work. Session length: about {Math.max(1, Math.round(elapsed / 60))} min.</p>
            <div className="card px-4"><Toggle checked={discomfort} onChange={setDiscomfort} label="I felt pain or discomfort" /></div>
            {discomfort && <Notice tone="warning">Pause the routine. A qualified pelvic-health physiotherapist can check whether you need strengthening or relaxation work.</Notice>}
            <Button size="lg" className="w-full" onClick={save}>Save session</Button>
          </>
        )}
      </div>
    </Sheet>
  );
}
