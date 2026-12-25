"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import type { ActivityLevel, Equipment, Experience, Profile, UserGoals } from "@/lib/types";
import { DEFAULT_GOALS, DEFAULT_PROFILE } from "@/lib/defaults";
import { ACTIVITY_LABELS, bmi, bmiCategory, dailyTargets, navyBodyFat } from "@/lib/calc";
import { EQUIPMENT_LABEL } from "@/lib/data/exercises";
import { generatePlan, recommendProgramme } from "@/lib/programmes";
import { useGoals, usePreferences, useProfile, useTable } from "@/lib/hooks";
import { insertRow } from "@/lib/store";
import { fmt, today, cn } from "@/lib/util";
import { Button, Field, Input, Notice, Rating, Select, Textarea, Toggle } from "@/components/ui/primitives";
import { Logo } from "@/components/logo";
import { useToast } from "@/components/ui/sheet";

const STEPS = ["You", "Body", "Measurements", "Goals", "Training", "Lifestyle", "Private baseline", "Your plan"];

type Draft = Omit<Profile, "id"> & { weight: number; waist: string; neck: string; hip: string };

export default function Onboarding() {
  const router = useRouter();
  const toast = useToast();
  const { profile, save: saveProfile } = useProfile();
  const { save: saveGoals } = useGoals();
  const { save: savePrefs } = usePreferences();
  const workouts = useTable("workouts");
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [d, setD] = useState<Draft>(() => ({ ...DEFAULT_PROFILE, ...(profile ?? {}), weight: profile?.start_weight_kg ?? DEFAULT_PROFILE.start_weight_kg, waist: "", neck: "", hip: "" }));
  const [g, setG] = useState<Omit<UserGoals, "id">>({ ...DEFAULT_GOALS });
  const [wellOn, setWellOn] = useState(false);
  const [base, setBase] = useState<Record<string, number | null>>({ libido: null, erection_quality: null, confidence: null, energy: null, stress: null });
  const [mornings, setMornings] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const num = (v: string) => (v === "" ? NaN : Number(v));

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0 && !d.first_name.trim()) e.first_name = "What should we call you?";
    if (step === 1) {
      if (!(d.age >= 16 && d.age <= 90)) e.age = "Enter an age between 16 and 90.";
      if (!(d.height_cm >= 130 && d.height_cm <= 230)) e.height = "Enter your height in cm (130–230).";
      if (!(d.weight >= 40 && d.weight <= 300)) e.weight = "Enter your weight in kg (40–300).";
    }
    if (step === 2) {
      const w = num(d.waist);
      if (d.waist && !(w >= 50 && w <= 200)) e.waist = "Waist should be 50–200 cm.";
      if (d.neck && !(num(d.neck) >= 25 && num(d.neck) <= 70)) e.neck = "Neck should be 25–70 cm.";
      if (d.hip && !(num(d.hip) >= 60 && num(d.hip) <= 200)) e.hip = "Hips should be 60–200 cm.";
    }
    if (step === 3 && !(g.target_weight_kg >= 40 && g.target_weight_kg <= 300)) e.target = "Enter a target weight in kg.";
    if (step === 4) {
      if (!(d.training_days >= 1 && d.training_days <= 6)) e.days = "Choose 1–6 days.";
      if (!(d.session_minutes >= 15 && d.session_minutes <= 150)) e.minutes = "Choose 15–150 minutes.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => validate() && setStep((s) => Math.min(STEPS.length - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const targets = dailyTargets({ sex: d.sex, age: d.age, height_cm: d.height_cm, weight_kg: d.weight, activity: d.activity_level, deficit_kcal: g.deficit_kcal, protein_g_per_kg: g.protein_g_per_kg, reference_weight_kg: g.target_weight_kg });
  const bmiV = bmi(d.weight, d.height_cm);
  const programme = recommendProgramme(d.training_days, d.equipment, d.experience);

  const finish = async () => {
    setBusy(true);
    try {
      const { weight, waist, neck, hip, ...rest } = d;
      const date = today();
      const milestones = [Math.round(weight), ...[105, 100, 95].filter((m) => m < weight && m >= g.target_weight_kg - 5)];
      await saveGoals({ ...g, milestones: [...new Set(milestones)] });
      await savePrefs({ performance_enabled: wellOn, performance_consent_at: wellOn ? new Date().toISOString() : null });
      await insertRow("weight_entries", { date, weight_kg: weight, note: "Starting point" });
      if (waist || neck || hip) {
        const bf = waist && neck ? navyBodyFat(d.sex, d.height_cm, num(waist), num(neck), hip ? num(hip) : null) : null;
        await insertRow("body_measurements", { date, waist_navel_cm: waist ? num(waist) : null, waist_narrow_cm: null, hip_cm: hip ? num(hip) : null, neck_cm: neck ? num(neck) : null, chest_cm: null, arm_cm: null, body_fat_pct: bf, body_fat_method: bf ? "navy_estimate" : null });
      }
      if (wellOn && (Object.values(base).some((v) => v !== null) || mornings !== "")) {
        await insertRow("wellness_entries", { date, libido: base.libido, erection_quality: base.erection_quality, confidence: base.confidence, energy: base.energy, stress: base.stress, sleep: null, satisfaction: null, morning_erections: mornings === "" ? null : Number(mornings), persistent_difficulty: false, note: "Baseline" });
      }
      for (const w of workouts.rows) await workouts.update(w.id, { active: false });
      const plan = generatePlan({ programmeId: programme, equipment: d.equipment, experience: d.experience, sessionMinutes: d.session_minutes, recovery: "good", injuries: d.injuries });
      for (const w of plan) await insertRow("workouts", w);
      await saveProfile({ ...rest, start_weight_kg: weight, onboarded: true });
      toast("Your plan is ready");
      router.replace("/");
    } catch (err) {
      toast((err as Error).message, "err");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pb-8 pt-safe">
      <div className="flex items-center justify-between py-5">
        <Logo size={34} />
        <span className="text-sm text-ink-3">
          {step + 1} / {STEPS.length}
        </span>
      </div>
      <div className="mb-8 flex gap-1.5" aria-hidden>
        {STEPS.map((s, k) => (
          <span key={s} className={cn("h-1 flex-1 rounded-full transition", k <= step ? "bg-blue" : "bg-white/10")} />
        ))}
      </div>

      <div key={step} className="flex-1 animate-fade-up space-y-5">
        <p className="text-sm font-medium text-blue-hi">{STEPS[step]}</p>

        {step === 0 && (
          <>
            <h1 className="text-[34px] font-semibold leading-tight tracking-tight">
              Stay healthy. Build strength.{" "}
              <span className="rounded-2xl bg-blue px-2.5 py-0.5">Own</span> your progress.
            </h1>
            <p className="text-ink-2">A few questions so your targets, workouts and meal plans are built for you. Everything can be changed later.</p>
            <Field label="First name" error={errors.first_name}>
              <Input autoFocus value={d.first_name} onChange={(e) => set("first_name", e.target.value)} placeholder="e.g. Sipho" aria-invalid={!!errors.first_name} />
            </Field>
            <Notice icon={ShieldCheck}>Your data stays private. Sensitive health entries are optional, and nothing is shared or used for advertising.</Notice>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Your body today</h1>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Age" error={errors.age}>
                <Input type="number" inputMode="numeric" value={d.age || ""} onChange={(e) => set("age", Number(e.target.value))} suffix="yrs" />
              </Field>
              <Field label="Sex (for calorie formula)">
                <Select value={d.sex} onChange={(e) => set("sex", e.target.value as Draft["sex"])}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </Select>
              </Field>
              <Field label="Height" error={errors.height}>
                <Input type="number" inputMode="decimal" value={d.height_cm || ""} onChange={(e) => set("height_cm", Number(e.target.value))} suffix="cm" />
              </Field>
              <Field label="Weight" error={errors.weight}>
                <Input type="number" inputMode="decimal" step="0.1" value={d.weight || ""} onChange={(e) => set("weight", Number(e.target.value))} suffix="kg" />
              </Field>
            </div>
            <Field label="Body type">
              <Input value={d.body_type} onChange={(e) => set("body_type", e.target.value)} />
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Measurements</h1>
            <p className="text-ink-2">Your waist is the best everyday signal of belly-fat loss.</p>
            <details className="card p-4 text-[14px] text-ink-2">
              <summary className="cursor-pointer font-medium text-ink">How to measure</summary>
              <ul className="mt-2 space-y-1">
                <li>• In the morning, before eating, standing relaxed.</li>
                <li>• Breathe out normally. Don&apos;t suck in.</li>
                <li>• Tape level around your navel, snug but not pressing.</li>
                <li>• Neck: just below the Adam&apos;s apple. Hips: the widest point.</li>
              </ul>
            </details>
            <Field label="Waist at navel" error={errors.waist} hint="Recommended">
              <Input type="number" inputMode="decimal" step="0.1" value={d.waist} onChange={(e) => set("waist", e.target.value)} suffix="cm" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Neck (optional)" error={errors.neck}>
                <Input type="number" inputMode="decimal" step="0.1" value={d.neck} onChange={(e) => set("neck", e.target.value)} suffix="cm" />
              </Field>
              <Field label="Hips (optional)" error={errors.hip}>
                <Input type="number" inputMode="decimal" step="0.1" value={d.hip} onChange={(e) => set("hip", e.target.value)} suffix="cm" />
              </Field>
            </div>
            <p className="text-xs text-ink-3">With waist and neck we can give a rough body-fat estimate (US Navy method). It's labelled as an estimate everywhere.</p>
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Your goals</h1>
            <Field label="First weight milestone" error={errors.target} hint="A checkpoint, not a finish line. Further targets depend on how your body composition changes.">
              <Input type="number" inputMode="decimal" value={g.target_weight_kg || ""} onChange={(e) => setG({ ...g, target_weight_kg: Number(e.target.value) })} suffix="kg" />
            </Field>
            <Field label="Primary goal">
              <Input value={g.primary_goal} onChange={(e) => setG({ ...g, primary_goal: e.target.value })} />
            </Field>
            <Field label="Secondary goal">
              <Input value={g.secondary_goal} onChange={(e) => setG({ ...g, secondary_goal: e.target.value })} />
            </Field>
            <Field label="Third goal">
              <Input value={g.third_goal} onChange={(e) => setG({ ...g, third_goal: e.target.value })} />
            </Field>
          </>
        )}

        {step === 4 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Training</h1>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Workouts now, per week">
                <Input type="number" inputMode="numeric" value={d.exercise_frequency} onChange={(e) => set("exercise_frequency", Number(e.target.value))} />
              </Field>
              <Field label="Days you can train" error={errors.days}>
                <Input type="number" inputMode="numeric" min={1} max={6} value={d.training_days} onChange={(e) => set("training_days", Number(e.target.value))} />
              </Field>
            </div>
            <Field label="Time per session" error={errors.minutes}>
              <Input type="number" inputMode="numeric" value={d.session_minutes} onChange={(e) => set("session_minutes", Number(e.target.value))} suffix="min" />
            </Field>
            <Field label="Equipment">
              <Select value={d.equipment} onChange={(e) => set("equipment", e.target.value as Equipment)}>
                {Object.entries(EQUIPMENT_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Experience">
              <Select value={d.experience} onChange={(e) => set("experience", e.target.value as Experience)}>
                <option value="beginner">Beginner (under 1 year of consistent lifting)</option>
                <option value="intermediate">Intermediate (1–3 years)</option>
                <option value="advanced">Advanced (3+ years)</option>
              </Select>
            </Field>
            <Field label="Injuries or limitations" hint="e.g. 'lower back', 'left knee'. Exercises that load these areas are swapped out.">
              <Input value={d.injuries} onChange={(e) => set("injuries", e.target.value)} />
            </Field>
          </>
        )}

        {step === 5 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Food and lifestyle</h1>
            <Field label="Daily activity outside training">
              <Select value={d.activity_level} onChange={(e) => set("activity_level", e.target.value as ActivityLevel)}>
                {Object.entries(ACTIVITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </Select>
            </Field>
            <Field label="Foods you enjoy">
              <Textarea value={d.food_preferences} onChange={(e) => set("food_preferences", e.target.value)} placeholder="e.g. pap, chicken, eggs, wors, oats" />
            </Field>
            <Field label="Dietary restrictions">
              <Input value={d.dietary_restrictions} onChange={(e) => set("dietary_restrictions", e.target.value)} placeholder="e.g. no pork, lactose intolerant" />
            </Field>
            <Field label="Typical sleep">
              <Input type="number" inputMode="decimal" step="0.5" value={d.sleep_hours} onChange={(e) => set("sleep_hours", Number(e.target.value))} suffix="hrs" />
            </Field>
          </>
        )}

        {step === 6 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Men&apos;s performance <span className="text-ink-3">(optional)</span></h1>
            <p className="text-ink-2">Private tracking of libido, erection quality, energy and confidence. It stays in a separate, locked area, is never shown on your home screen unless you choose, and is never shared or used for advertising.</p>
            <div className="card px-5">
              <Toggle checked={wellOn} onChange={setWellOn} label="Turn on private Men's Performance tracking" desc="You can switch this off and delete the data at any time." />
            </div>
            {wellOn && (
              <div className="space-y-5">
                <p className="text-sm text-ink-3">Baseline (optional, skip anything):</p>
                <Rating label="Libido" value={base.libido} onChange={(v) => setBase({ ...base, libido: v })} />
                <Rating label="Erection quality" value={base.erection_quality} onChange={(v) => setBase({ ...base, erection_quality: v })} />
                <Field label="Morning erections in the last 7 days (optional)">
                  <Input type="number" inputMode="numeric" min={0} max={7} value={mornings} onChange={(e) => setMornings(e.target.value)} />
                </Field>
                <Rating label="Sexual confidence" value={base.confidence} onChange={(v) => setBase({ ...base, confidence: v })} />
                <Rating label="Energy" value={base.energy} onChange={(v) => setBase({ ...base, energy: v })} />
                <Rating label="Stress" value={base.stress} onChange={(v) => setBase({ ...base, stress: v })} low="Calm" high="Very stressed" />
              </div>
            )}
            {!wellOn && <Button variant="ghost" onClick={() => setStep(7)}>Skip this step</Button>}
          </>
        )}

        {step === 7 && (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Your starting plan, {d.first_name || "champ"}</h1>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Maintenance" value={fmt(targets.maintenance, 0)} unit="kcal" />
              <Stat label="Daily target" value={fmt(targets.calories, 0)} unit="kcal" accent />
              <Stat label="Protein" value={fmt(targets.protein_g, 0)} unit="g" />
              <Stat label="Steps" value={g.daily_steps.toLocaleString("en-ZA")} unit="/day" />
            </div>
            <Notice>
              Estimated with the Mifflin-St Jeor equation, with a conservative {targets.deficit} kcal deficit. Targets adjust after a few weeks based on your actual weight trend.
            </Notice>
            <div className="card p-5">
              <p className="text-sm text-ink-3">BMI</p>
              <p className="num text-3xl font-semibold">{fmt(bmiV, 1)} <span className="text-base font-normal text-ink-2">{bmiCategory(bmiV)}</span></p>
              <p className="mt-2 text-[13px] text-ink-3">BMI can overestimate body fat in muscular people because it can&apos;t tell muscle from fat. Your waist measurement and strength are better guides.</p>
            </div>
            <div className="card p-5">
              <p className="text-sm text-ink-3">Training</p>
              <p className="text-lg font-semibold">{d.training_days} days · {d.session_minutes} min · {EQUIPMENT_LABEL[d.equipment]}</p>
              <p className="text-[13px] text-ink-3">We&apos;ll generate your workouts from this. You can switch programmes in Training.</p>
            </div>
            <p className="text-xs text-ink-3">Project Vitality is a wellness and fitness tool, not a medical device. It doesn&apos;t diagnose conditions. Speak to a doctor before big changes if you have a health condition.</p>
          </>
        )}
      </div>

      <div className="sticky bottom-0 mt-8 flex gap-3 bg-gradient-to-t from-bg via-bg to-transparent pb-safe pt-4">
        {step > 0 && <Button variant="secondary" size="lg" icon={ArrowLeft} onClick={back} aria-label="Back" className="px-5" />}
        {step < STEPS.length - 1 ? (
          <Button size="lg" className="flex-1" onClick={next}>
            Continue <ArrowRight size={18} />
          </Button>
        ) : (
          <Button size="lg" className="flex-1" onClick={finish} disabled={busy} icon={Check}>
            {busy ? "Building your plan…" : "Start my transformation"}
          </Button>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, unit, accent }: { label: string; value: string; unit: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-[22px] border p-4", accent ? "border-transparent bg-blue" : "border-line bg-card")}>
      <p className={cn("text-[13px]", accent ? "text-white/80" : "text-ink-3")}>{label}</p>
      <p className="num mt-1 text-2xl font-semibold">
        {value} <span className="text-sm font-normal opacity-70">{unit}</span>
      </p>
    </div>
  );
}
