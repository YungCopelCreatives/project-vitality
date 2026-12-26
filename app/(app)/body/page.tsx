"use client";

import Link from "next/link";
import { useState } from "react";
import { Camera, Flag, Flame, Percent, Ruler, Scale, Trash2 } from "lucide-react";
import { useBody } from "@/lib/derived";
import { bmi, bmiCategory, trendPerWeek, waistToHeight, weeklyRate } from "@/lib/calc";
import { fmt, fmtDate, signed, today, cn } from "@/lib/util";
import { useTable } from "@/lib/hooks";
import { Button, Card, CardTitle, EmptyState, FilterPills, Metric, Notice, PageHeader, SectionHeading } from "@/components/ui/primitives";
import { LineChart } from "@/components/ui/charts";
import { MeasurementSheet, WeightSheet } from "@/components/log-sheets";
import { ProgressPhotos } from "@/components/photos";
import { useConfirm } from "@/components/ui/sheet";

export default function BodyPage() {
  const b = useBody();
  const weights = useTable("weight_entries");
  const meas = useTable("body_measurements");
  const confirm = useConfirm();
  const [sheet, setSheet] = useState<null | "w" | "m">(null);
  const [tab, setTab] = useState<"weight" | "waist" | "fat">("weight");

  const wPts = b.weights.map((w) => ({ date: w.date, value: w.weight_kg }));
  const rate = weeklyRate(wPts, today());
  const monthly = trendPerWeek(wPts.filter((p) => p.date >= new Date(Date.now() - 31 * 86400000).toISOString().slice(0, 10)));
  const waistPts = b.measurements.filter((m) => m.waist_navel_cm).map((m) => ({ date: m.date, value: m.waist_navel_cm! }));
  const fatPts = b.measurements.filter((m) => m.body_fat_pct).map((m) => ({ date: m.date, value: m.body_fat_pct! }));
  const latestFat = [...b.measurements].reverse().find((m) => m.body_fat_pct);
  const bmiV = bmi(b.current, b.profile.height_cm);
  const whr = b.latestWaist ? waistToHeight(b.latestWaist, b.profile.height_cm) : null;
  const ratePct = rate !== null ? (-rate / b.current) * 100 : null;
  const milestones = [...new Set([...b.goals.milestones, b.goals.target_weight_kg])].sort((x, y) => y - x);
  const ref = b.sevenDayAvg ?? b.current;

  const delW = async (id: string) => (await confirm({ title: "Delete entry?", body: "This weight entry will be removed.", confirm: "Delete", danger: true })) && weights.remove(id);
  const delM = async (id: string) => (await confirm({ title: "Delete entry?", body: "This measurement entry will be removed.", confirm: "Delete", danger: true })) && meas.remove(id);

  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader stack title="Body" sub="Recomposition, not just weight loss." right={<><Button size="sm" icon={Scale} onClick={() => setSheet("w")}>Weight</Button><Button size="sm" variant="secondary" icon={Ruler} onClick={() => setSheet("m")}>Measure</Button></>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4"><Metric value={fmt(b.current)} unit="kg" label="Latest weigh-in" size="md" /></Card>
        <Card className="p-4"><Metric value={fmt(b.sevenDayAvg)} unit="kg" label="7-day average" size="md" /></Card>
        <Card className="p-4">
          <Metric value={rate === null ? "–" : signed(rate)} unit={rate === null ? "" : "kg/wk"} label={ratePct === null ? "Weekly rate (needs 2 weeks)" : ratePct > 1 ? "Faster than 1%/wk: ease off" : ratePct >= 0.25 ? "Sustainable pace" : "Weekly rate"} size="md" />
        </Card>
        <Card className="p-4"><Metric value={monthly === null ? "–" : signed(monthly * 4.3)} unit={monthly === null ? "" : "kg"} label="Monthly trend" size="md" /></Card>
        <Card className="p-4"><Metric value={fmt(b.latestWaist)} unit="cm" label={b.firstWaist && b.latestWaist ? `Waist (${signed(b.latestWaist - b.firstWaist)} cm since start)` : "Waist at navel"} size="md" /></Card>
        <Card className="p-4"><Metric value={whr ? fmt(whr, 2) : "–"} label={whr ? (whr < 0.5 ? "Waist-to-height, under 0.5" : "Waist-to-height, aim for under 0.5") : "Waist-to-height"} size="md" /></Card>
        <Card className="p-4"><Metric value={fmt(latestFat?.body_fat_pct)} unit="%" label={latestFat ? (latestFat.body_fat_method === "manual" ? "Body fat (your entry)" : "Body fat (estimate)") : "Body fat"} size="md" /></Card>
        <Card className="p-4"><Metric value={fmt(bmiV)} label={`BMI · ${bmiCategory(bmiV)}`} size="md" /></Card>
      </div>
      <p className="mt-3 text-xs text-ink-3">BMI can overestimate body fat in muscular people. Waist and strength trends are better guides. Body-fat estimates use the US Navy circumference method and can be 3–4 points out either way.</p>

      <div className="mt-6">
        <FilterPills label="Chart" value={tab} onChange={setTab} options={[{ value: "weight", label: "Weight" }, { value: "waist", label: "Waist" }, { value: "fat", label: "Body fat" }]} />
      </div>
      <Card elevated className="mt-4">
        {tab === "weight" && (wPts.length >= 2 ? <LineChart series={wPts} secondary={{ points: b.avgSeries, label: "7-day average" }} unit=" kg" height={200} /> : <EmptyState icon={Scale} title="Not enough weigh-ins" body="Log at least two days to see your trend and 7-day average." />)}
        {tab === "waist" && (waistPts.length >= 2 ? <LineChart series={waistPts} unit=" cm" height={200} /> : <EmptyState icon={Ruler} title="Not enough waist entries" body="Measure weekly at the navel. Two entries make a trend." />)}
        {tab === "fat" && (fatPts.length >= 2 ? <LineChart series={fatPts} unit="%" height={200} /> : <EmptyState icon={Percent} title="Not enough body-fat entries" body="Enter a measured value, or log waist and neck for an estimate." />)}
      </Card>

      <div className="mt-2 grid gap-5 lg:grid-cols-2">
        <section>
          <SectionHeading title="Milestones" sub="Checkpoints, not a mandatory endpoint" action="Edit" href="/profile/goals" />
          <Card>
            <ul className="space-y-1">
              {milestones.map((m, k) => {
                const reached = ref <= m;
                return (
                  <li key={m} className="flex items-center gap-3 py-2">
                    <span className={cn("grid size-9 place-items-center rounded-full border", reached ? "border-transparent bg-success/20 text-success" : "border-line text-ink-3")}><Flag size={16} /></span>
                    <span className="flex-1">
                      <span className="num text-[17px] font-semibold">{m} kg</span>
                      <span className="ml-2 text-[13px] text-ink-3">{k === 0 && m >= b.start ? "Starting point" : m === b.goals.target_weight_kg ? "Current target" : "Checkpoint"}</span>
                    </span>
                    <span className={cn("text-[13px]", reached ? "text-success" : "text-ink-3")}>{reached ? "Reached" : `${fmt(ref - m)} kg to go`}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-xs text-ink-3">Set further targets based on how your waist, strength and photos change, not a fixed number.</p>
          </Card>
        </section>

        <section>
          <SectionHeading title="Belly fat strategy" action="Read" href="/learn/belly-fat-strategy" />
          <Card>
            <CardTitle icon={Flame} title="Overall fat loss shrinks your waist" sub="Spot reduction isn't scientifically reliable" />
            <ul className="space-y-2 text-[14px] text-ink-2">
              <li>• Eat <b className="text-ink">{fmt(b.targets.calories, 0)} kcal</b> (a {b.targets.deficit} kcal deficit from about {fmt(b.targets.maintenance, 0)} maintenance)</li>
              <li>• Eat <b className="text-ink">{b.targets.protein_g} g protein</b> to protect muscle</li>
              <li>• Walk <b className="text-ink">{b.goals.daily_steps.toLocaleString("en-ZA")} steps</b> a day, building toward 10,000 if it suits you</li>
              <li>• Lift {b.profile.training_days}× a week, and sleep 7–9 hours</li>
            </ul>
            {b.targets.floorApplied && <div className="mt-3"><Notice tone="warning">Your calorie target is held at a safe minimum, so it won't go lower.</Notice></div>}
          </Card>
        </section>
      </div>

      <SectionHeading title="Progress photos" sub="Private, with before-and-after comparison" />
      <Card><ProgressPhotos /></Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <section>
          <SectionHeading title="Weight history" />
          <Card className="p-2">
            {b.weights.length === 0 ? <EmptyState icon={Scale} title="No entries" body="Your weigh-ins will appear here." /> : (
              <ul className="max-h-80 divide-y divide-line overflow-y-auto">
                {[...b.weights].reverse().map((w) => (
                  <li key={w.id} className="flex items-center justify-between px-3 py-3">
                    <span className="text-[14px] text-ink-2">{fmtDate(w.date, { weekday: "short", day: "numeric", month: "short" })}</span>
                    <span className="flex items-center gap-3"><span className="num font-medium">{fmt(w.weight_kg)} kg</span>
                      <button onClick={() => delW(w.id)} aria-label="Delete weight entry" className="text-ink-3 hover:text-danger"><Trash2 size={16} /></button></span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
        <section>
          <SectionHeading title="Measurement history" />
          <Card className="p-2">
            {b.measurements.length === 0 ? <EmptyState icon={Ruler} title="No entries" body="Your measurements will appear here." /> : (
              <ul className="max-h-80 divide-y divide-line overflow-y-auto">
                {[...b.measurements].reverse().map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 px-3 py-3 text-[13px]">
                    <span className="text-ink-2">{fmtDate(m.date)}</span>
                    <span className="num flex-1 text-right text-ink">
                      {[m.waist_navel_cm && `Waist ${m.waist_navel_cm}`, m.hip_cm && `Hip ${m.hip_cm}`, m.neck_cm && `Neck ${m.neck_cm}`, m.chest_cm && `Chest ${m.chest_cm}`, m.arm_cm && `Arm ${m.arm_cm}`, m.body_fat_pct && `${m.body_fat_pct}% BF${m.body_fat_method === "navy_estimate" ? " (est.)" : ""}`].filter(Boolean).join(" · ")}
                    </span>
                    <button onClick={() => delM(m.id)} aria-label="Delete measurement entry" className="text-ink-3 hover:text-danger"><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </div>
      <p className="mt-6 text-center text-xs text-ink-3"><Camera className="mr-1 inline" size={12} />Photos and measurements are never used for medical or body-fat diagnoses. <Link className="underline" href="/learn/bmi-muscular">Why BMI misleads</Link></p>
    </div>
  );
}
