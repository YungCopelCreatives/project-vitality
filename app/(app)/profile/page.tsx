"use client";

import Link from "next/link";
import { Bell, ChevronRight, Download, Dumbbell, LogOut, Ruler, Salad, Shield, Target, Trash2, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useBody } from "@/lib/derived";
import { useAuth } from "@/components/auth";
import { EQUIPMENT_LABEL } from "@/lib/data/exercises";
import { bmi } from "@/lib/calc";
import { fmt } from "@/lib/util";
import { Card, PageHeader } from "@/components/ui/primitives";
import { Logo } from "@/components/logo";

export default function Profile() {
  const { profile, goals, current, targets } = useBody();
  const { mode, email, signOut } = useAuth();
  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader title="Profile" />
      <Card elevated className="flex flex-col items-center text-center lg:flex-row lg:text-left">
        <span className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-blue to-[#1d3fa0] text-4xl font-semibold ring-4 ring-white/10">{(profile.first_name || "V")[0].toUpperCase()}</span>
        <div className="mt-4 lg:ml-6 lg:mt-0">
          <h2 className="text-2xl font-semibold">{profile.first_name || "You"}</h2>
          <p className="text-[14px] text-ink-3">{mode === "cloud" ? email : "Device mode: data stays in this browser"}</p>
          <p className="mt-1 text-[14px] text-ink-2">{goals.primary_goal} · {goals.secondary_goal}</p>
        </div>
        <div className="mt-5 grid w-full grid-cols-4 gap-2 lg:ml-auto lg:mt-0 lg:w-auto">
          {[["Height", fmt(profile.height_cm, 0), "cm"], ["Weight", fmt(current), "kg"], ["BMI", fmt(bmi(current, profile.height_cm)), ""], ["Target", fmt(goals.target_weight_kg, 0), "kg"]].map(([l, v, u]) => (
            <div key={l} className="rounded-2xl bg-white/[0.04] px-3 py-2.5 text-center">
              <p className="num text-lg font-semibold">{v}<span className="text-[11px] font-normal text-ink-3">{u}</span></p>
              <p className="text-[11px] text-ink-3">{l}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-2">
          <Row href="/profile/edit" icon={UserRound} label="Personal information" sub={`${profile.age} yrs · ${profile.country} · ${profile.experience}`} />
          <Row href="/body" icon={Ruler} label="Body measurements" sub="Weight, waist, photos" />
          <Row href="/training" icon={Dumbbell} label="Training preferences" sub={`${profile.training_days} days · ${profile.session_minutes} min · ${EQUIPMENT_LABEL[profile.equipment]}`} />
          <Row href="/profile/goals" icon={Salad} label="Nutrition and targets" sub={`${targets.calories} kcal · ${targets.protein_g} g protein`} />
          <Row href="/profile/goals" icon={Target} label="Goals and milestones" sub={`First milestone ${goals.target_weight_kg} kg`} />
        </Card>
        <Card className="p-2">
          <Row href="/profile/privacy" icon={Shield} label="Privacy" sub="Sensitive data, consent, AI" />
          <Row href="/profile/notifications" icon={Bell} label="Notifications" sub="Discreet reminders" />
          <Row href="/profile/privacy#export" icon={Download} label="Data export" sub="CSV and JSON" />
          <Row href="/profile/privacy#delete" icon={Trash2} label="Account deletion" sub="Remove everything" danger />
          {mode === "cloud" && (
            <button onClick={signOut} className="flex w-full items-center gap-4 rounded-2xl px-3 py-3.5 text-left hover:bg-white/[0.03]">
              <span className="grid size-10 place-items-center rounded-full border border-line"><LogOut size={18} /></span>
              <span className="flex-1 text-[15px]">Sign out</span>
            </button>
          )}
        </Card>
      </div>

      <div className="mt-8 flex flex-col items-center gap-2 text-center text-xs text-ink-3">
        <Logo size={28} />
        <p>A product of Open Success · v0.1</p>
        <p className="max-w-md">Project Vitality is a wellness and fitness tool, not a medical device. It doesn&apos;t diagnose erectile dysfunction, low testosterone, cardiovascular disease, hormonal disorders or infertility. Never stop prescribed medication without your doctor.</p>
      </div>
    </div>
  );
}

function Row({ href, icon: Icon, label, sub, danger }: { href: string; icon: LucideIcon; label: string; sub: string; danger?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-4 rounded-2xl px-3 py-3.5 hover:bg-white/[0.03]">
      <span className={`grid size-10 place-items-center rounded-full border border-line ${danger ? "text-danger" : ""}`}><Icon size={18} /></span>
      <span className="min-w-0 flex-1"><span className={`block text-[15px] ${danger ? "text-danger" : ""}`}>{label}</span><span className="block truncate text-[12px] text-ink-3">{sub}</span></span>
      <ChevronRight size={18} className="text-ink-3" />
    </Link>
  );
}
