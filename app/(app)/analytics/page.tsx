"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowUpRight, BedDouble, Beef, CalendarCheck, Download, Footprints, Printer, Ruler, Scale, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useBody, useCoach } from "@/lib/derived";
import { usePreferences, useTable } from "@/lib/hooks";
import { volume } from "@/lib/calc";
import { addDays, fmt, fmtDate, today, cn } from "@/lib/util";
import { download, toCSV } from "@/lib/export";
import { Button, Card, EmptyState, FilterPills, IconButton, PageHeader, SectionHeading, Trend } from "@/components/ui/primitives";
import { BarChart, LineChart } from "@/components/ui/charts";
import { Sheet } from "@/components/ui/sheet";
import { InsightCard } from "@/components/insight-card";

type Range = "all" | "week" | "month" | "3m" | "6m";
type M = "waist" | "weight" | "bodyfat" | "calories" | "protein" | "steps" | "volume" | "cardio";
const RANGES: { value: Range; label: string }[] = [
  { value: "all", label: "All Time" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "3m", label: "3 Months" },
  { value: "6m", label: "6 Months" },
];
const METRICS: { value: M; label: string; unit: string; kind: "line" | "bar"; good: "down" | "up" }[] = [
  { value: "waist", label: "Waist Circumference", unit: "cm", kind: "line", good: "down" },
  { value: "weight", label: "Weight", unit: "kg", kind: "line", good: "down" },
  { value: "bodyfat", label: "Body-fat estimate", unit: "%", kind: "line", good: "down" },
  { value: "calories", label: "Calories", unit: "kcal", kind: "bar", good: "down" },
  { value: "protein", label: "Protein", unit: "g", kind: "bar", good: "up" },
  { value: "steps", label: "Steps", unit: "", kind: "bar", good: "up" },
  { value: "volume", label: "Training volume", unit: "kg", kind: "bar", good: "up" },
  { value: "cardio", label: "Cardio duration", unit: "min", kind: "bar", good: "up" },
];

function rangeStart(r: Range): string {
  const t = today();
  if (r === "week") return addDays(t, -6);
  if (r === "month") return addDays(t, -29);
  if (r === "3m") return addDays(t, -90);
  if (r === "6m") return addDays(t, -181);
  return "0000-01-01";
}

export default function Analytics() {
  const body = useBody();
  const coach = useCoach();
  const { prefs } = usePreferences();
  const meals = useTable("meal_entries");
  const activity = useTable("activity_entries");
  const sets = useTable("workout_sets");
  const sessions = useTable("workout_sessions");
  const sleep = useTable("sleep_entries");
  const wellness = useTable("wellness_entries");
  const [range, setRange] = useState<Range>("all");
  const [metric, setMetric] = useState<M>("waist");
  const [picker, setPicker] = useState(false);
  const from = rangeStart(range);
  const meta = METRICS.find((m) => m.value === metric)!;

  // daily aggregates
  const daily = useMemo(() => {
    const map = new Map<string, { kcal: number; protein: number; steps: number | null; volume: number; cardio: number }>();
    const g = (d: string) => map.get(d) ?? { kcal: 0, protein: 0, steps: null, volume: 0, cardio: 0 };
    for (const m of meals.rows) { const x = g(m.date); x.kcal += m.kcal; x.protein += m.protein_g; map.set(m.date, x); }
    for (const a of activity.rows) { const x = g(a.date); if (a.steps) x.steps = Math.max(x.steps ?? 0, a.steps); if (a.type !== "steps") x.cardio += a.minutes ?? 0; map.set(a.date, x); }
    const ok = new Set(sessions.rows.filter((s) => s.status === "completed").map((s) => s.id));
    for (const s of sets.rows) if (ok.has(s.session_id)) { const x = g(s.date); x.volume += volume([s]); map.set(s.date, x); }
    return map;
  }, [meals.rows, activity.rows, sets.rows, sessions.rows]);

  const linePts = useMemo(() => {
    if (metric === "weight") return body.weights.map((w) => ({ date: w.date, value: w.weight_kg }));
    if (metric === "waist") return body.measurements.filter((m) => m.waist_navel_cm).map((m) => ({ date: m.date, value: m.waist_navel_cm! }));
    if (metric === "bodyfat") return body.measurements.filter((m) => m.body_fat_pct).map((m) => ({ date: m.date, value: m.body_fat_pct! }));
    return [];
  }, [metric, body.weights, body.measurements]);
  const inRange = linePts.filter((p) => p.date >= from);

  const field: "kcal" | "protein" | "steps" | "volume" | "cardio" = metric === "calories" ? "kcal" : (metric as "protein" | "steps" | "volume" | "cardio");
  const bars = useMemo(() => {
    if (meta.kind !== "bar") return [];
    const weekly = range !== "week";
    if (!weekly) {
      return Array.from({ length: 7 }, (_, k) => {
        const d = addDays(today(), k - 6);
        const v = daily.get(d)?.[field];
        return { key: d, label: fmtDate(d, { weekday: "short" }).slice(0, 3), value: v ? Math.round(v) : null };
      });
    }
    const n = range === "month" ? 5 : range === "3m" ? 13 : range === "6m" ? 26 : 12;
    return Array.from({ length: n }, (_, k) => {
      const end = addDays(today(), -7 * (n - 1 - k));
      const days = Array.from({ length: 7 }, (_, j) => addDays(end, -j));
      const vals = days.map((d) => daily.get(d)?.[field]).filter((v): v is number => !!v);
      const agg = field === "volume" || field === "cardio" ? vals.reduce((a, b) => a + b, 0) : vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      return { key: end, label: n > 13 ? (k % 4 === 0 ? fmtDate(end, { day: "numeric", month: "short" }) : "") : fmtDate(end, { day: "numeric", month: "numeric" }), value: agg ? Math.round(agg) : null };
    });
  }, [meta.kind, range, daily, field]);

  const latest = inRange.at(-1)?.value ?? null;
  const prev = inRange.length > 1 ? inRange.at(-2)!.value : null;
  const first = inRange[0]?.value ?? null;

  // secondary cards
  const wIn = body.weights.filter((w) => w.date >= from);
  const mIn = body.measurements.filter((m) => m.date >= from && m.waist_navel_cm);
  const dIn = [...daily.entries()].filter(([d]) => d >= from);
  const protDays = dIn.filter(([, v]) => v.protein > 0);
  const stepDays = dIn.filter(([, v]) => v.steps);
  const sIn = sleep.rows.filter((s) => s.date >= from);
  const sessIn = sessions.rows.filter((s) => s.status === "completed" && s.date >= from);
  const weeksSpan = Math.max(1, Math.min(range === "all" ? 52 : 999, Math.ceil((Date.now() - new Date((range === "all" ? (sessIn.map((s) => s.date).sort()[0] ?? today()) : from) + "T12:00:00").getTime()) / (7 * 86400000))));
  const consistency = Math.round((sessIn.length / (weeksSpan * body.profile.training_days)) * 100);

  const exportReport = () => {
    const rows = [...daily.entries()].sort(([a], [b]) => a.localeCompare(b)).filter(([d]) => d >= from).map(([date, v]) => ({
      date,
      weight_kg: body.weights.filter((w) => w.date === date).at(-1)?.weight_kg ?? "",
      waist_cm: body.measurements.filter((m) => m.date === date).at(-1)?.waist_navel_cm ?? "",
      kcal: Math.round(v.kcal) || "",
      protein_g: Math.round(v.protein) || "",
      steps: v.steps ?? "",
      training_volume_kg: Math.round(v.volume) || "",
      cardio_min: v.cardio || "",
    }));
    download(`vitality-report-${range}-${today()}.csv`, toCSV(rows) || "no data");
  };

  const wellTrend = prefs.performance_enabled && wellness.rows.length >= 2;

  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader title={<>Your<br className="lg:hidden" /> Analytics</>} sub="Understand your progress." right={<IconButton icon={SlidersHorizontal} label="Choose metric" onClick={() => setPicker(true)} />} />
      <FilterPills label="Time range" value={range} onChange={setRange} options={RANGES} />

      <Card elevated className="mt-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <button onClick={() => setPicker(true)} className="flex items-center gap-3 text-left">
            <span className="grid size-11 place-items-center rounded-full border border-line"><Activity size={18} /></span>
            <span><span className="block text-[17px] font-semibold">{meta.label}</span><span className="text-[13px] text-ink-3">{meta.kind === "line" ? `Avg. ${meta.unit}` : range === "week" ? "Daily" : "Weekly average"}</span></span>
          </button>
          <button onClick={() => setPicker(true)} aria-label="Switch metric" className="grid size-11 place-items-center rounded-full border border-line text-ink-2 hover:text-ink"><ArrowUpRight size={18} /></button>
        </div>
        {meta.kind === "line" ? (
          inRange.length >= 2 ? (
            <>
              <div className="flex items-end gap-6">
                <div><p className="num text-[44px] font-semibold leading-none">{fmt(latest)}</p><p className="mt-1 text-[13px] text-ink-3">Latest · {meta.unit}</p></div>
                <div className="pb-1"><p className="num text-lg text-ink-2">{fmt(prev)}</p><p className="text-[12px] text-ink-3">Previous</p></div>
                <div className="pb-1"><Trend value={latest !== null && first !== null ? latest - first : null} unit={` ${meta.unit}`} goodWhen={meta.good} /><p className="text-[12px] text-ink-3">Change in range</p></div>
              </div>
              <div className="mt-5"><LineChart series={inRange} unit={` ${meta.unit}`} height={200} /></div>
            </>
          ) : (
            <EmptyState icon={Ruler} title="Not enough data in this range" body={`Log ${meta.label.toLowerCase()} on at least two days to see a chart.`} />
          )
        ) : bars.some((b) => b.value) ? (
          <BarChart bars={bars} unit={meta.unit ? ` ${meta.unit}` : ""} target={metric === "calories" ? body.targets.calories : metric === "protein" ? body.targets.protein_g : metric === "steps" ? body.goals.daily_steps : undefined} />
        ) : (
          <EmptyState icon={Activity} title="No data in this range" body={`Nothing logged for ${meta.label.toLowerCase()} yet.`} />
        )}
        <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5">
          {METRICS.map((m) => (
            <button key={m.value} onClick={() => setMetric(m.value)} className={cn("h-9 shrink-0 rounded-full px-4 text-[13px] transition", metric === m.value ? "bg-blue text-white" : "border border-line text-ink-2 hover:text-ink")}>{m.label.replace(" Circumference", "")}</button>
          ))}
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Small icon={Scale} title="Weight change" value={wIn.length >= 2 ? fmt(wIn.at(-1)!.weight_kg - wIn[0].weight_kg) : "–"} unit="kg" trend={wIn.length >= 2 ? wIn.at(-1)!.weight_kg - wIn[0].weight_kg : null} good="down" />
        <Small icon={Ruler} title="Waist change" value={mIn.length >= 2 ? fmt(mIn.at(-1)!.waist_navel_cm! - mIn[0].waist_navel_cm!) : "–"} unit="cm" trend={mIn.length >= 2 ? mIn.at(-1)!.waist_navel_cm! - mIn[0].waist_navel_cm! : null} good="down" />
        <Small icon={Beef} title="Average protein" value={protDays.length ? fmt(protDays.reduce((a, [, v]) => a + v.protein, 0) / protDays.length, 0) : "–"} unit="g" sub={`Target ${body.targets.protein_g} g`} />
        <Small icon={Footprints} title="Average steps" value={stepDays.length ? Math.round(stepDays.reduce((a, [, v]) => a + (v.steps ?? 0), 0) / stepDays.length).toLocaleString("en-ZA") : "–"} unit="" sub={`Target ${body.goals.daily_steps.toLocaleString("en-ZA")}`} />
        <Small icon={CalendarCheck} title="Training consistency" value={sessIn.length ? String(Math.min(100, consistency)) : "–"} unit="%" sub={`${sessIn.length} sessions`} />
        <Small icon={BedDouble} title="Sleep duration" value={sIn.length ? fmt(sIn.reduce((a, b) => a + b.hours, 0) / sIn.length) : "–"} unit="h" sub="Average" />
      </div>

      <section id="report">
        <SectionHeading title="Weekly report" sub="Written from your recorded data only" />
        <Card>
          <div className="space-y-2 text-[15px] leading-relaxed">{coach.summary.map((s) => <p key={s}>{s}</p>)}</div>
          {wellTrend && <p className="mt-3 text-[13px] text-ink-3">Men&apos;s performance trends are in the private Performance area and aren&apos;t included here.</p>}
          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            <Button size="sm" icon={Download} onClick={exportReport}>Export CSV</Button>
            <Button size="sm" variant="secondary" icon={Printer} onClick={() => window.print()}>Save as PDF</Button>
          </div>
        </Card>
        {coach.insights.filter((i) => !i.private).length > 0 && <div className="mt-3 grid gap-3 lg:grid-cols-2">{coach.insights.filter((i) => !i.private).map((i) => <InsightCard key={i.id} insight={i} />)}</div>}
      </section>

      <Sheet open={picker} onClose={() => setPicker(false)} title="Choose metric">
        <div className="grid grid-cols-2 gap-2 pb-2">
          {METRICS.map((m) => (
            <button key={m.value} onClick={() => { setMetric(m.value); setPicker(false); }} className={cn("rounded-2xl border p-4 text-left text-[14px]", metric === m.value ? "border-blue bg-blue/15" : "border-line hover:bg-white/5")}>{m.label}</button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function Small({ icon: Icon, title, value, unit, trend, good, sub }: { icon: LucideIcon; title: string; value: string; unit: string; trend?: number | null; good?: "down" | "up"; sub?: string }) {
  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-full border border-line"><Icon size={16} /></span>
        <span className="text-[13px] leading-tight text-ink-2">{title}</span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="num text-[30px] font-semibold leading-none">{value}<span className="ml-1 text-[13px] font-normal text-ink-3">{value === "–" ? "" : unit}</span></p>
      </div>
      <div className="mt-1.5">{trend !== undefined ? <Trend value={trend} goodWhen={good} unit={` ${unit}`} /> : <span className="text-[12px] text-ink-3">{sub}</span>}</div>
    </Card>
  );
}
