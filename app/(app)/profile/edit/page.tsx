"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import type { ActivityLevel, Experience, Profile } from "@/lib/types";
import { useProfile } from "@/lib/hooks";
import { ACTIVITY_LABELS } from "@/lib/calc";
import { Button, Card, Field, Input, PageHeader, Select, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/sheet";

export default function EditProfile() {
  const { profile, save } = useProfile();
  const toast = useToast();
  const [f, setF] = useState<Profile | null>(profile);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (profile && !f) setF(profile);
  }, [profile, f]);
  if (!f) return null;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.first_name.trim()) return setErr("Name is required.");
    if (!(f.age >= 16 && f.age <= 90)) return setErr("Age must be 16–90.");
    if (!(f.height_cm >= 130 && f.height_cm <= 230)) return setErr("Height must be 130–230 cm.");
    if (!(f.start_weight_kg >= 40 && f.start_weight_kg <= 300)) return setErr("Starting weight must be 40–300 kg.");
    if (!(f.sleep_hours >= 0 && f.sleep_hours <= 16)) return setErr("Sleep must be 0–16 hours.");
    setErr(null);
    const { id: _i, user_id: _u, created_at: _c, ...rest } = f;
    void _i; void _u; void _c;
    await save(rest);
    toast("Profile saved");
  };
  return (
    <div className="mx-auto max-w-xl pt-6 lg:pt-0">
      <Link href="/profile" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Profile</Link>
      <PageHeader title="Personal information" />
      <Card className="space-y-4">
        <Field label="First name"><Input value={f.first_name} onChange={(e) => set("first_name", e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Age"><Input type="number" value={f.age} onChange={(e) => set("age", Number(e.target.value))} suffix="yrs" /></Field>
          <Field label="Sex (calorie formula)">
            <Select value={f.sex} onChange={(e) => set("sex", e.target.value as Profile["sex"])}><option value="male">Male</option><option value="female">Female</option></Select>
          </Field>
          <Field label="Height"><Input type="number" value={f.height_cm} onChange={(e) => set("height_cm", Number(e.target.value))} suffix="cm" /></Field>
          <Field label="Starting weight"><Input type="number" step="0.1" value={f.start_weight_kg} onChange={(e) => set("start_weight_kg", Number(e.target.value))} suffix="kg" /></Field>
        </div>
        <Field label="Body type"><Input value={f.body_type} onChange={(e) => set("body_type", e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Country"><Input value={f.country} onChange={(e) => set("country", e.target.value)} /></Field>
          <Field label="Currency"><Input value={f.currency} onChange={(e) => set("currency", e.target.value.toUpperCase().slice(0, 3))} /></Field>
        </div>
        <Field label="Daily activity">
          <Select value={f.activity_level} onChange={(e) => set("activity_level", e.target.value as ActivityLevel)}>
            {Object.entries(ACTIVITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </Select>
        </Field>
        <Field label="Training experience">
          <Select value={f.experience} onChange={(e) => set("experience", e.target.value as Experience)}>
            <option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
          </Select>
        </Field>
        <Field label="Injuries or limitations"><Input value={f.injuries} onChange={(e) => set("injuries", e.target.value)} /></Field>
        <Field label="Food preferences"><Textarea value={f.food_preferences} onChange={(e) => set("food_preferences", e.target.value)} /></Field>
        <Field label="Dietary restrictions"><Input value={f.dietary_restrictions} onChange={(e) => set("dietary_restrictions", e.target.value)} /></Field>
        <Field label="Typical sleep"><Input type="number" step="0.5" value={f.sleep_hours} onChange={(e) => set("sleep_hours", Number(e.target.value))} suffix="hrs" /></Field>
        {err && <p role="alert" className="text-sm text-danger">{err}</p>}
        <Button size="lg" className="w-full" onClick={submit}>Save changes</Button>
      </Card>
    </div>
  );
}
