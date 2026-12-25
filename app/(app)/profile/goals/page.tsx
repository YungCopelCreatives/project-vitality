"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Plus, X } from "lucide-react";
import type { UserGoals } from "@/lib/types";
import { useGoals } from "@/lib/hooks";
import { useBody, useCoach } from "@/lib/derived";
import { calorieAdjustment, dailyTargets } from "@/lib/calc";
import { daysBetween, today } from "@/lib/util";
import { Button, Card, Field, Input, Notice, PageHeader, SectionHeading } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/sheet";

export default function Goals() {
  const { goals, save } = useGoals();
  const body = useBody();
  const coach = useCoach();
  const toast = useToast();
  const [g, setG] = useState<UserGoals>(goals);
  const [newM, setNewM] = useState("");
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => setG(goals), [goals]);

  const preview = dailyTargets({ sex: body.profile.sex, age: body.profile.age, height_cm: body.profile.height_cm, weight_kg: body.current, activity: body.profile.activity_level, deficit_kcal: g.deficit_kcal, protein_g_per_kg: g.protein_g_per_kg, reference_weight_kg: g.target_weight_kg, calorie_override: g.calorie_override, protein_override: g.protein_override, water_override_ml: g.water_ml });
  const weeks = body.weights.length ? daysBetween(body.weights[0].date, today()) / 7 : 0;
  const adj = calorieAdjustment(coach.numbers.weightChange, body.current, weeks);

  const submit = async () => {
    if (!(g.target_weight_kg >= 40 && g.target_weight_kg <= 300)) return setErr("Target weight must be 40–300 kg.");
    if (!(g.deficit_kcal >= 0 && g.deficit_kcal <= 500)) return setErr("Keep the deficit between 0 and 500 kcal. No crash diets.");
    if (!(g.protein_g_per_kg >= 1.2 && g.protein_g_per_kg <= 2.5)) return setErr("Protein should be 1.2–2.5 g per kg.");
    if (!(g.daily_steps >= 1000 && g.daily_steps <= 30000)) return setErr("Steps target must be 1,000–30,000.");
    if (g.calorie_override !== null && !(g.calorie_override >= 1200 && g.calorie_override <= 6000)) return setErr("Calorie override must be 1,200–6,000.");
    setErr(null);
    const { id: _i, user_id: _u, created_at: _c, ...rest } = g;
    void _i; void _u; void _c;
    await save({ ...rest, milestones: [...new Set(g.milestones)].sort((a, b) => b - a) });
    toast("Targets saved");
  };
  const num = (k: keyof UserGoals, v: string) => setG({ ...g, [k]: v === "" ? null : Number(v) });

  return (
    <div className="mx-auto max-w-xl pt-6 lg:pt-0">
      <Link href="/profile" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Profile</Link>
      <PageHeader title="Goals and targets" sub="All calculations are local and reproducible." />

      <Card elevated className="grid grid-cols-2 gap-3">
        {[["BMR", preview.bmr, "kcal"], ["Maintenance", preview.maintenance, "kcal"], ["Daily target", preview.calories, "kcal"], ["Protein", preview.protein_g, "g"], ["Carbs", preview.carbs_g, "g"], ["Fat", preview.fat_g, "g"], ["Fibre", preview.fibre_g, "g"], ["Water", (preview.water_ml / 1000).toFixed(1), "L"]].map(([l, v, u]) => (
          <div key={l as string} className="rounded-2xl bg-white/[0.04] p-3"><p className="text-[12px] text-ink-3">{l}</p><p className="num text-xl font-semibold">{v} <span className="text-xs font-normal text-ink-3">{u}</span></p></div>
        ))}
        <p className="col-span-2 text-xs text-ink-3">Mifflin-St Jeor BMR × activity factor = maintenance. Target = maintenance − deficit (capped at 500 kcal, never below BMR). Protein = g/kg × target weight.</p>
      </Card>

      {adj && adj.change !== 0 && (
        <div className="mt-4"><Notice>
          {adj.reason}{" "}
          <button className="font-medium text-blue-hi underline" onClick={() => setG({ ...g, deficit_kcal: Math.max(0, Math.min(500, g.deficit_kcal - adj.change)) })}>Apply ({adj.change > 0 ? "+" : ""}{adj.change} kcal)</button>
        </Notice></div>
      )}

      <Card className="mt-4 space-y-4">
        <Field label="First weight milestone"><Input type="number" step="0.5" value={g.target_weight_kg} onChange={(e) => num("target_weight_kg", e.target.value)} suffix="kg" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Calorie deficit" hint="300–500 recommended"><Input type="number" value={g.deficit_kcal} onChange={(e) => num("deficit_kcal", e.target.value)} suffix="kcal" /></Field>
          <Field label="Protein per kg target" hint="1.6–2.2 typical"><Input type="number" step="0.1" value={g.protein_g_per_kg} onChange={(e) => num("protein_g_per_kg", e.target.value)} suffix="g/kg" /></Field>
          <Field label="Daily steps"><Input type="number" step="500" value={g.daily_steps} onChange={(e) => num("daily_steps", e.target.value)} /></Field>
          <Field label="Water"><Input type="number" step="250" value={g.water_ml} onChange={(e) => num("water_ml", e.target.value)} suffix="ml" /></Field>
        </div>
        <SectionHeading title="Manual overrides" sub="Leave empty to use the calculation" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Calories"><Input type="number" value={g.calorie_override ?? ""} onChange={(e) => num("calorie_override", e.target.value)} suffix="kcal" /></Field>
          <Field label="Protein"><Input type="number" value={g.protein_override ?? ""} onChange={(e) => num("protein_override", e.target.value)} suffix="g" /></Field>
        </div>
        <SectionHeading title="Milestones" />
        <div className="flex flex-wrap gap-2">
          {[...g.milestones].sort((a, b) => b - a).map((m) => (
            <span key={m} className="inline-flex h-10 items-center gap-2 rounded-full border border-line pl-4 pr-2 text-sm">{m} kg <button aria-label={`Remove ${m} kg`} onClick={() => setG({ ...g, milestones: g.milestones.filter((x) => x !== m) })} className="grid size-6 place-items-center rounded-full hover:bg-white/10"><X size={14} /></button></span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input type="number" step="0.5" value={newM} onChange={(e) => setNewM(e.target.value)} placeholder="Add milestone" suffix="kg" />
          <Button variant="secondary" icon={Plus} onClick={() => { const v = Number(newM); if (v >= 40 && v <= 300) { setG({ ...g, milestones: [...g.milestones, v] }); setNewM(""); } }} aria-label="Add milestone" />
        </div>
        <SectionHeading title="Goals" />
        <Field label="Primary"><Input value={g.primary_goal} onChange={(e) => setG({ ...g, primary_goal: e.target.value })} /></Field>
        <Field label="Secondary"><Input value={g.secondary_goal} onChange={(e) => setG({ ...g, secondary_goal: e.target.value })} /></Field>
        <Field label="Third"><Input value={g.third_goal} onChange={(e) => setG({ ...g, third_goal: e.target.value })} /></Field>
        {err && <p role="alert" className="text-sm text-danger">{err}</p>}
        <Button size="lg" className="w-full" onClick={submit}>Save targets</Button>
      </Card>
    </div>
  );
}
