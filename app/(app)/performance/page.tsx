"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, BookOpen, ChevronRight, EyeOff, HeartPulse, Lock, Plus, ShieldCheck, Sparkles, Trash2, Wind } from "lucide-react";
import type { PelvicFloorSession, WellnessEntry } from "@/lib/types";
import { usePreferences, useTable } from "@/lib/hooks";
import { useCoach } from "@/lib/derived";
import { ARTICLES, MEDICAL_ESCALATION } from "@/lib/data/learn";
import { addDays, fmt, fmtDate, today, cn } from "@/lib/util";
import { Badge, Button, Card, CardTitle, EmptyState, Field, FilterPills, Input, Notice, PageHeader, ProgressBar, Rating, SectionHeading, Textarea, Toggle } from "@/components/ui/primitives";
import { LineChart } from "@/components/ui/charts";
import { Sheet, useConfirm, useToast } from "@/components/ui/sheet";
import { InsightCard } from "@/components/insight-card";
import { PelvicPlayer } from "@/components/pelvic";
import { ActivitySheet } from "@/components/log-sheets";

type Metric = "libido" | "erection_quality" | "morning_erections" | "energy" | "confidence" | "stress";
const METRICS: { value: Metric; label: string }[] = [
  { value: "libido", label: "Libido" },
  { value: "erection_quality", label: "Erection quality" },
  { value: "morning_erections", label: "Morning erections" },
  { value: "energy", label: "Energy" },
  { value: "confidence", label: "Confidence" },
  { value: "stress", label: "Stress" },
];

const UNLOCK = "vitality:perf-unlocked";

export default function Performance() {
  const { prefs, save, loading } = usePreferences();
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => setUnlocked(sessionStorage.getItem(UNLOCK) === "1"), []);

  if (loading) return null;
  if (!prefs.performance_enabled) return <Consent onEnable={() => save({ performance_enabled: true, performance_consent_at: new Date().toISOString() })} />;
  if (prefs.performance_lock && !unlocked)
    return (
      <div className="grid min-h-[70dvh] place-items-center text-center">
        <div>
          <span className="mx-auto grid size-16 place-items-center rounded-full border border-line bg-white/[0.03]"><Lock size={26} /></span>
          <h1 className="mt-5 text-2xl font-semibold">Private area</h1>
          <p className="mt-1 text-ink-2">Hidden until you open it on this device.</p>
          <Button className="mt-6" size="lg" onClick={() => { sessionStorage.setItem(UNLOCK, "1"); setUnlocked(true); }}>Open Men&apos;s Performance</Button>
        </div>
      </div>
    );
  return <PerformanceInner onLock={() => { sessionStorage.removeItem(UNLOCK); setUnlocked(false); }} lockOn={prefs.performance_lock} />;
}

function Consent({ onEnable }: { onEnable: () => void }) {
  return (
    <div className="mx-auto max-w-xl pt-8 lg:pt-0">
      <PageHeader title="Men's Performance" sub="Your health. Your confidence. Your progress." />
      <Card className="space-y-4">
        <ShieldCheck className="text-blue-hi" size={28} />
        <p className="text-[15px] text-ink-2">A discreet, evidence-based space to track libido, erection quality, morning erections, energy and confidence alongside the lifestyle factors that affect them: cardio fitness, body composition, sleep and stress.</p>
        <ul className="space-y-2 text-[14px] text-ink-2">
          <li>• Every entry is optional, and you can skip any question.</li>
          <li>• It&apos;s never shown on your home screen unless you choose, and never in notifications.</li>
          <li>• It&apos;s never shared, never used for advertising, and never sent to AI services.</li>
          <li>• You can delete it all at any time from Profile → Privacy.</li>
        </ul>
        <p className="text-xs text-ink-3">This is a wellness tracker, not a diagnosis or treatment. It makes no promises about erections, testosterone or size.</p>
        <Button size="lg" className="w-full" onClick={onEnable}>Turn on private tracking</Button>
      </Card>
    </div>
  );
}

function PerformanceInner({ onLock, lockOn }: { onLock: () => void; lockOn: boolean }) {
  const wellness = useTable("wellness_entries");
  const sleep = useTable("sleep_entries");
  const activity = useTable("activity_entries");
  const pelvic = useTable("pelvic_floor_sessions");
  const coach = useCoach();
  const confirm = useConfirm();
  const [checkin, setCheckin] = useState(false);
  const [metric, setMetric] = useState<Metric>("libido");
  const [player, setPlayer] = useState<PelvicFloorSession["routine"] | null>(null);
  const [cardio, setCardio] = useState(false);

  const rows = useMemo(() => [...wellness.rows].sort((a, b) => a.date.localeCompare(b.date)), [wellness.rows]);
  const last14 = rows.filter((r) => r.date >= addDays(today(), -13));
  const avg = (k: Metric) => {
    const v = last14.map((r) => r[k]).filter((x): x is number => x !== null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const sleepQ = (() => {
    const s = sleep.rows.filter((r) => r.date >= addDays(today(), -13));
    return s.length ? s.reduce((a, b) => a + b.quality, 0) / s.length : null;
  })();
  const series = rows.filter((r) => r[metric] !== null).map((r) => ({ date: r.date, value: r[metric] as number }));

  const week = activity.rows.filter((a) => a.date >= addDays(today(), -6) && a.type !== "steps");
  const cardioMin = week.reduce((a, b) => a + (b.minutes ?? 0), 0);
  const hr = [...activity.rows].filter((a) => a.resting_hr).sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.resting_hr ?? null;
  const consistency = [0, 1, 2, 3].filter((w) => activity.rows.filter((a) => a.type !== "steps" && a.date <= addDays(today(), -7 * w) && a.date > addDays(today(), -7 * (w + 1))).reduce((s, a) => s + (a.minutes ?? 0), 0) >= 150).length;
  const pelvicWeek = pelvic.rows.filter((p) => p.date >= addDays(today(), -6));
  const privateInsights = coach.insights.filter((i) => i.private);

  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader title="Men's Performance" sub="Your health. Your confidence. Your progress." right={lockOn ? <Button size="sm" variant="secondary" icon={EyeOff} onClick={onLock}>Hide</Button> : undefined} />

      {privateInsights.length > 0 && <div className="mb-5 space-y-3">{privateInsights.map((i) => <InsightCard key={i.id} insight={i} />)}</div>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card elevated>
          <CardTitle icon={Sparkles} title="Performance overview" sub="14-day average of your private check-ins" right={<Button size="sm" icon={Plus} onClick={() => setCheckin(true)}>Check in</Button>} />
          <div className="grid grid-cols-3 gap-2">
            <Score label="Energy" v={avg("energy")} />
            <Score label="Libido" v={avg("libido")} />
            <Score label="Erection quality" v={avg("erection_quality")} />
            <Score label="Morning erections" v={avg("morning_erections")} max={7} unit="/wk" />
            <Score label="Sleep quality" v={sleepQ} />
            <Score label="Confidence" v={avg("confidence")} />
          </div>
          <div className="mt-5"><FilterPills label="Trend metric" value={metric} onChange={setMetric} options={METRICS} /></div>
          <div className="mt-4">
            {series.length >= 2 ? <LineChart series={series} dp={metric === "morning_erections" ? 0 : 1} /> : <EmptyState icon={Activity} title="Not enough check-ins" body="Check in weekly (or more often) to see a private trend." />}
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle icon={HeartPulse} title="Cardiovascular health" sub="Good blood flow supports erectile health" right={<Button size="sm" variant="secondary" icon={Plus} onClick={() => setCardio(true)}>Cardio</Button>} />
            <div className="grid grid-cols-3 gap-2 text-center">
              <Score label="Sessions (7d)" v={week.length} raw />
              <Score label="Resting HR" v={hr} raw unit=" bpm" />
              <Score label="150-min weeks" v={consistency} raw unit="/4" />
            </div>
            <div className="mt-4"><ProgressBar value={cardioMin} max={150} label="Weekly active minutes" showValue={`${cardioMin} / 150 min`} tone={cardioMin >= 150 ? "success" : "blue"} /></div>
          </Card>

          <Card className="bg-gradient-to-br from-[#16202f] to-card">
            <CardTitle icon={Wind} title="Pelvic Floor Training" sub="Gentle strength plus full relaxation" />
            <div className="mb-4 flex items-center justify-between text-[14px]">
              <span className="text-ink-2">Scheduled: once a day, about 3–5 min</span>
              <Badge tone={pelvicWeek.length >= 5 ? "success" : "default"}>{pelvicWeek.length}/7 this week</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Button size="sm" onClick={() => setPlayer("beginner")}>Beginner</Button>
              <Button size="sm" variant="secondary" onClick={() => setPlayer("intermediate")}>Intermediate</Button>
              <Button size="sm" variant="secondary" onClick={() => setPlayer("relaxation")}>Relax</Button>
            </div>
            <Link href="/learn/pelvic-floor" className="mt-3 block text-[13px] text-blue-hi">How to find the right muscles →</Link>
          </Card>
        </div>
      </div>

      <SectionHeading title="Learn" sub="Evidence-based, no false promises" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.filter((a) => a.private || ["sleep-recovery", "stress"].includes(a.slug)).map((a) => (
          <Link key={a.slug} href={`/learn/${a.slug}`} className="card flex items-center gap-4 p-4 transition hover:bg-elevated">
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line"><BookOpen size={18} /></span>
            <span className="min-w-0 flex-1"><span className="block font-medium">{a.title}</span><span className="block truncate text-[12px] text-ink-3">{a.summary}</span></span>
            <ChevronRight size={18} className="text-ink-3" />
          </Link>
        ))}
      </div>

      <SectionHeading title="Check-in history" />
      <Card className="p-2">
        {rows.length === 0 ? <EmptyState icon={Lock} title="No entries" body="Your private check-ins appear here." /> : (
          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {[...rows].reverse().map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-3 py-3 text-[13px]">
                <span className="text-ink-2">{fmtDate(r.date)}</span>
                <span className="num flex-1 text-right">{[r.libido && `L ${r.libido}`, r.erection_quality && `EQ ${r.erection_quality}`, r.morning_erections !== null && `AM ${r.morning_erections}/7`, r.energy && `En ${r.energy}`, r.confidence && `C ${r.confidence}`].filter(Boolean).join(" · ") || "Notes only"}</span>
                <button onClick={async () => (await confirm({ title: "Delete entry?", body: "This private entry will be removed permanently.", confirm: "Delete", danger: true })) && wellness.remove(r.id)} aria-label="Delete entry" className="text-ink-3 hover:text-danger"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="mt-6"><Notice>{MEDICAL_ESCALATION} Don&apos;t use prescription medicines, hormones or &ldquo;enhancement&rdquo; supplements without a doctor.</Notice></div>

      <CheckinSheet open={checkin} onClose={() => setCheckin(false)} />
      <PelvicPlayer open={!!player} onClose={() => setPlayer(null)} routine={player ?? "beginner"} />
      <ActivitySheet open={cardio} onClose={() => setCardio(false)} defaultType="walk" />
    </div>
  );
}

function Score({ label, v, max = 5, unit = "/5", raw }: { label: string; v: number | null; max?: number; unit?: string; raw?: boolean }) {
  return (
    <div className="rounded-2xl bg-white/[0.03] px-2 py-3 text-center">
      <p className="num text-[22px] font-semibold leading-tight">{v === null ? "–" : fmt(v, raw ? 0 : 1)}<span className="text-[11px] font-normal text-ink-3">{v === null ? "" : unit}</span></p>
      {!raw && v !== null && <div className="mx-auto mt-1.5 h-1 w-10 overflow-hidden rounded-full bg-white/10"><div className={cn("h-full", label === "Stress" ? "bg-warning" : "bg-blue")} style={{ width: `${(v / max) * 100}%` }} /></div>}
      <p className="mt-1 text-[11px] leading-tight text-ink-3">{label}</p>
    </div>
  );
}

function CheckinSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const empty = { libido: null, erection_quality: null, confidence: null, energy: null, stress: null, sleep: null, satisfaction: null } as Record<string, number | null>;
  const [r, setR] = useState(empty);
  const [am, setAm] = useState("");
  const [difficulty, setDifficulty] = useState(false);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today());
  const wellness = useTable("wellness_entries");
  useEffect(() => {
    if (open) {
      setR(empty);
      setAm("");
      setDifficulty(false);
      setNote("");
      setDate(today());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const save = async () => {
    if (am !== "" && !(Number(am) >= 0 && Number(am) <= 7)) return toast("Morning erections: enter 0–7.", "err");
    if (Object.values(r).every((v) => v === null) && am === "" && !note.trim() && !difficulty) return toast("Fill in at least one item, or close to skip.", "err");
    const entry: Omit<WellnessEntry, "id"> = { date, libido: r.libido, erection_quality: r.erection_quality, confidence: r.confidence, energy: r.energy, stress: r.stress, sleep: r.sleep, satisfaction: r.satisfaction, morning_erections: am === "" ? null : Number(am), persistent_difficulty: difficulty, note: note.trim() || null };
    await wellness.insert(entry);
    toast("Saved privately");
    onClose();
  };
  const R = (k: string, label: string, low?: string, high?: string) => <Rating label={label} value={r[k]} onChange={(v) => setR({ ...r, [k]: v })} low={low} high={high} />;
  return (
    <Sheet open={open} onClose={onClose} title="Private check-in" footer={<Button size="lg" className="w-full" onClick={save}>Save privately</Button>}>
      <div className="space-y-5">
        <p className="text-[13px] text-ink-3">Everything is optional. Answer only what you want to track.</p>
        {R("libido", "Libido")}
        {R("erection_quality", "Erection quality")}
        <Field label="Morning erections in the last 7 days"><Input type="number" inputMode="numeric" min={0} max={7} value={am} onChange={(e) => setAm(e.target.value)} suffix="/ 7" /></Field>
        {R("confidence", "Sexual confidence")}
        {R("energy", "Energy")}
        {R("stress", "Stress", "Calm", "Very stressed")}
        {R("sleep", "Sleep quality", "Poor", "Great")}
        {R("satisfaction", "General satisfaction")}
        <div className="card px-4"><Toggle checked={difficulty} onChange={setDifficulty} label="Ongoing erection difficulties" desc="We'll suggest speaking to a professional, never a diagnosis" /></div>
        <Field label="Private notes (optional)"><Textarea value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <Field label="Date"><Input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></Field>
      </div>
    </Sheet>
  );
}
