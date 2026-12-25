"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ActivityEntry } from "@/lib/types";
import { insertRow } from "@/lib/store";
import { navyBodyFat } from "@/lib/calc";
import { useProfile } from "@/lib/hooks";
import { today } from "@/lib/util";
import { Button, Field, Input, Rating, Select, Toggle } from "./ui/primitives";
import { Sheet, useToast } from "./ui/sheet";

function useSubmit(onClose: () => void) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      toast(ok);
      onClose();
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

const n = (v: string) => (v.trim() === "" ? null : Number(v));

export function WeightSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [date, setDate] = useState(today());
  const [kg, setKg] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useSubmit(onClose);
  useEffect(() => {
    if (open) {
      setKg("");
      setErr(null);
      setDate(today());
    }
  }, [open]);
  const submit = () => {
    const v = Number(kg);
    if (!(v >= 40 && v <= 300)) return setErr("Enter a weight between 40 and 300 kg.");
    if (date > today()) return setErr("The date can't be in the future.");
    run(() => insertRow("weight_entries", { date, weight_kg: Math.round(v * 10) / 10, note: null }), "Weight saved");
  };
  return (
    <Sheet open={open} onClose={onClose} title="Log weight" footer={<Button size="lg" className="w-full" disabled={busy} onClick={submit}>Save weight</Button>}>
      <div className="space-y-4">
        <Field label="Weight" error={err}>
          <Input type="number" inputMode="decimal" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} suffix="kg" aria-invalid={!!err} onKeyDown={(e) => e.key === "Enter" && submit()} />
        </Field>
        <Field label="Date">
          <Input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <p className="text-xs text-ink-3">Weigh in the morning, after the toilet, before eating. Daily swings of 1–2 kg are normal water changes, so the 7-day average is what counts.</p>
      </div>
    </Sheet>
  );
}

export function MeasurementSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile } = useProfile();
  const [date, setDate] = useState(today());
  const [f, setF] = useState({ waist: "", narrow: "", hip: "", neck: "", chest: "", arm: "", bf: "" });
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useSubmit(onClose);
  useEffect(() => {
    if (open) {
      setF({ waist: "", narrow: "", hip: "", neck: "", chest: "", arm: "", bf: "" });
      setErr(null);
      setDate(today());
    }
  }, [open]);
  const est = profile && f.waist && f.neck ? navyBodyFat(profile.sex, profile.height_cm, Number(f.waist), Number(f.neck), n(f.hip)) : null;
  const submit = () => {
    const vals = Object.values(f).filter((v) => v.trim() !== "");
    if (!vals.length) return setErr("Enter at least one measurement.");
    if (Object.entries(f).some(([k, v]) => v && (Number.isNaN(Number(v)) || Number(v) <= 0 || (k === "bf" ? Number(v) > 60 : Number(v) > 250)))) return setErr("Check the numbers. One looks out of range.");
    const manualBf = n(f.bf);
    run(
      () =>
        insertRow("body_measurements", {
          date,
          waist_navel_cm: n(f.waist),
          waist_narrow_cm: n(f.narrow),
          hip_cm: n(f.hip),
          neck_cm: n(f.neck),
          chest_cm: n(f.chest),
          arm_cm: n(f.arm),
          body_fat_pct: manualBf ?? est,
          body_fat_method: manualBf !== null ? "manual" : est !== null ? "navy_estimate" : null,
        }),
      "Measurements saved",
    );
  };
  const fld = (k: keyof typeof f, label: string, suffix = "cm") => (
    <Field label={label}>
      <Input type="number" inputMode="decimal" step="0.1" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} suffix={suffix} />
    </Field>
  );
  return (
    <Sheet open={open} onClose={onClose} title="Log measurements" footer={<Button size="lg" className="w-full" disabled={busy} onClick={submit}>Save measurements</Button>}>
      <div className="space-y-4">
        {fld("waist", "Waist at navel")}
        <div className="grid grid-cols-2 gap-3">
          {fld("narrow", "Narrowest waist")}
          {fld("hip", "Hips")}
          {fld("neck", "Neck")}
          {fld("chest", "Chest")}
          {fld("arm", "Arm (flexed)")}
          {fld("bf", "Body fat (if measured)", "%")}
        </div>
        {est !== null && !f.bf && <p className="rounded-2xl bg-white/[0.04] p-3 text-[13px] text-ink-2">Estimated body fat: <b className="text-ink">{est}%</b>. This is a US Navy circumference estimate, often 3–4 points out either way. Use it for the trend only.</p>}
        <Field label="Date">
          <Input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {err && <p role="alert" className="text-sm text-danger">{err}</p>}
        <Link href="/learn/measuring-guide" className="block text-sm text-blue-hi">How to measure consistently →</Link>
      </div>
    </Sheet>
  );
}

export function ActivitySheet({ open, onClose, defaultType = "steps" }: { open: boolean; onClose: () => void; defaultType?: ActivityEntry["type"] }) {
  const [type, setType] = useState<ActivityEntry["type"]>(defaultType);
  const [date, setDate] = useState(today());
  const [steps, setSteps] = useState("");
  const [minutes, setMinutes] = useState("");
  const [intensity, setIntensity] = useState<ActivityEntry["intensity"]>("zone2");
  const [hr, setHr] = useState("");
  const [kcal, setKcal] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useSubmit(onClose);
  useEffect(() => {
    if (open) {
      setType(defaultType);
      setSteps("");
      setMinutes("");
      setHr("");
      setKcal("");
      setErr(null);
      setDate(today());
    }
  }, [open, defaultType]);
  const submit = () => {
    if (type === "steps") {
      const s = Number(steps);
      if (!(s > 0 && s < 100000)) return setErr("Enter your step count.");
    } else if (!(Number(minutes) > 0 && Number(minutes) < 600)) return setErr("Enter the duration in minutes.");
    if (hr && !(Number(hr) >= 30 && Number(hr) <= 120)) return setErr("Resting heart rate should be 30–120 bpm.");
    run(
      () =>
        insertRow("activity_entries", {
          date,
          type,
          steps: type === "steps" ? Number(steps) : null,
          minutes: type === "steps" ? null : Number(minutes),
          intensity: type === "steps" ? null : intensity,
          kcal: kcal ? Number(kcal) : null,
          resting_hr: hr ? Number(hr) : null,
        }),
      "Activity saved",
    );
  };
  return (
    <Sheet open={open} onClose={onClose} title="Log activity" footer={<Button size="lg" className="w-full" disabled={busy} onClick={submit}>Save activity</Button>}>
      <div className="space-y-4">
        <Field label="Type">
          <Select value={type} onChange={(e) => setType(e.target.value as ActivityEntry["type"])}>
            <option value="steps">Daily steps</option>
            <option value="walk">Walk</option>
            <option value="incline_walk">Incline walk</option>
            <option value="cycle">Cycling</option>
            <option value="swim">Swimming</option>
            <option value="jog">Jog</option>
            <option value="intervals">Intervals</option>
            <option value="other">Other cardio</option>
          </Select>
        </Field>
        {type === "steps" ? (
          <Field label="Steps (total for the day)" hint="If you log steps twice on one day, the higher number counts.">
            <Input type="number" inputMode="numeric" value={steps} onChange={(e) => setSteps(e.target.value)} />
          </Field>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Duration">
                <Input type="number" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} suffix="min" />
              </Field>
              <Field label="Intensity">
                <Select value={intensity ?? "zone2"} onChange={(e) => setIntensity(e.target.value as ActivityEntry["intensity"])}>
                  <option value="easy">Easy</option>
                  <option value="zone2">Zone 2 (can talk)</option>
                  <option value="hard">Hard (few words)</option>
                </Select>
              </Field>
            </div>
            <Field label="Calories burned (from your device, optional)">
              <Input type="number" inputMode="numeric" value={kcal} onChange={(e) => setKcal(e.target.value)} suffix="kcal" />
            </Field>
          </>
        )}
        <Field label="Resting heart rate (optional)" hint="Measured on waking, from a watch or by counting your pulse for 60 s.">
          <Input type="number" inputMode="numeric" value={hr} onChange={(e) => setHr(e.target.value)} suffix="bpm" />
        </Field>
        <Field label="Date">
          <Input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      </div>
    </Sheet>
  );
}

export function SleepSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [date, setDate] = useState(today());
  const [hours, setHours] = useState("7");
  const [r, setR] = useState<Record<string, number | null>>({ quality: 3, stress: 3, fatigue: 3, energy: 3 });
  const [rest, setRest] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useSubmit(onClose);
  useEffect(() => {
    if (open) {
      setDate(today());
      setErr(null);
    }
  }, [open]);
  const submit = () => {
    const h = Number(hours);
    if (!(h >= 0 && h <= 16)) return setErr("Enter hours slept (0–16).");
    run(() => insertRow("sleep_entries", { date, hours: h, quality: r.quality ?? 3, stress: r.stress ?? 3, fatigue: r.fatigue ?? 3, energy: r.energy ?? 3, rest_day: rest }), "Recovery saved");
  };
  return (
    <Sheet open={open} onClose={onClose} title="Sleep and recovery" footer={<Button size="lg" className="w-full" disabled={busy} onClick={submit}>Save</Button>}>
      <div className="space-y-5">
        <Field label="Hours slept last night" error={err}>
          <Input type="number" inputMode="decimal" step="0.25" value={hours} onChange={(e) => setHours(e.target.value)} suffix="hrs" />
        </Field>
        <Rating label="Sleep quality" value={r.quality} onChange={(v) => setR({ ...r, quality: v })} low="Poor" high="Great" allowSkip={false} />
        <Rating label="Energy" value={r.energy} onChange={(v) => setR({ ...r, energy: v })} allowSkip={false} />
        <Rating label="Stress" value={r.stress} onChange={(v) => setR({ ...r, stress: v })} low="Calm" high="Very stressed" allowSkip={false} />
        <Rating label="Training fatigue" value={r.fatigue} onChange={(v) => setR({ ...r, fatigue: v })} low="Fresh" high="Very sore" allowSkip={false} />
        <div className="card px-4">
          <Toggle checked={rest} onChange={setRest} label="Rest day" />
        </div>
        <Field label="Date">
          <Input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
      </div>
    </Sheet>
  );
}
