"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BedDouble, FlaskConical, Moon, Plus, Trash2, Zap } from "lucide-react";
import { useTable } from "@/lib/hooks";
import { addDays, fmt, fmtDate, today } from "@/lib/util";
import { BarChart } from "@/components/ui/charts";
import { Button, Card, CardTitle, EmptyState, Field, Input, Notice, PageHeader, SectionHeading, Textarea } from "@/components/ui/primitives";
import { SleepSheet } from "@/components/log-sheets";
import { Sheet, useConfirm, useToast } from "@/components/ui/sheet";

export default function Recovery() {
  const sleep = useTable("sleep_entries");
  const labs = useTable("lab_results");
  const confirm = useConfirm();
  const [log, setLog] = useState(false);
  const [lab, setLab] = useState(false);

  const days = useMemo(() => Array.from({ length: 7 }, (_, k) => addDays(today(), k - 6)), []);
  const bars = days.map((d) => {
    const e = sleep.rows.filter((s) => s.date === d).at(-1);
    return { key: d, label: fmtDate(d, { weekday: "short" }).slice(0, 3), value: e ? e.hours : null };
  });
  const week = sleep.rows.filter((s) => s.date >= days[0]);
  const avg = (k: "hours" | "quality" | "stress" | "fatigue" | "energy") => (week.length ? week.reduce((a, b) => a + b[k], 0) / week.length : null);
  const restDays = week.filter((w) => w.rest_day).length;

  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader title="Recovery" sub="Sleep, stress and readiness." right={<Button icon={Plus} onClick={() => setLog(true)}>Log</Button>} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card elevated>
          <CardTitle icon={Moon} title="Sleep duration" sub="Last 7 nights" />
          {week.length ? <BarChart bars={bars} unit=" h" dp={1} target={7.5} /> : <EmptyState icon={BedDouble} title="No sleep logged" body="Log last night's sleep to start your recovery trend." action={<Button size="sm" onClick={() => setLog(true)}>Log sleep</Button>} />}
        </Card>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Average sleep" v={avg("hours")} unit="h" />
          <Stat label="Sleep quality" v={avg("quality")} unit="/5" />
          <Stat label="Energy" v={avg("energy")} unit="/5" />
          <Stat label="Stress" v={avg("stress")} unit="/5" />
          <Stat label="Training fatigue" v={avg("fatigue")} unit="/5" />
          <Stat label="Rest days" v={restDays} unit="/7" dp={0} />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle icon={Zap} title="Sleep hygiene" href="/learn/sleep-recovery" />
          <ul className="space-y-2 text-[14px] text-ink-2">
            <li>• Same wake time daily, weekends included</li>
            <li>• Morning daylight; no caffeine after about 2 pm</li>
            <li>• Cool, dark, quiet room; screens off 30–60 min before bed</li>
            <li>• Keep alcohol low, since it fragments sleep</li>
            <li>• 7–9 hours is the target for most men</li>
          </ul>
        </Card>
        <Card>
          <CardTitle icon={FlaskConical} title="Hormones and testosterone" href="/learn/testosterone" />
          <p className="text-[14px] text-ink-2">Sleep, body composition, nutrition, health and medications all affect testosterone. This app never estimates your levels from symptoms or photos and doesn&apos;t diagnose deficiency. If you have symptoms, ask a doctor about a morning blood test.</p>
        </Card>
      </div>

      <SectionHeading title="Lab results journal" sub="Record results your clinician gives you" />
      <Card>
        <div className="mb-3 flex justify-end"><Button size="sm" icon={Plus} onClick={() => setLab(true)}>Add result</Button></div>
        {labs.rows.length === 0 ? <EmptyState icon={FlaskConical} title="No results recorded" body="e.g. total testosterone, HbA1c, cholesterol or blood pressure, exactly as your clinician reported them." /> : (
          <ul className="divide-y divide-line">
            {[...labs.rows].sort((a, b) => b.date.localeCompare(a.date)).map((l) => (
              <li key={l.id} className="flex items-start justify-between gap-3 py-3">
                <span>
                  <span className="block font-medium">{l.test}: <span className="num">{l.value} {l.unit}</span></span>
                  <span className="block text-[12px] text-ink-3">{fmtDate(l.date, { day: "numeric", month: "short", year: "numeric" })}{l.reference_range ? ` · ref ${l.reference_range}` : ""}</span>
                  {l.clinician_note && <span className="mt-1 block text-[13px] text-ink-2">{l.clinician_note}</span>}
                </span>
                <button onClick={async () => (await confirm({ title: "Delete result?", body: "This lab result will be removed.", confirm: "Delete", danger: true })) && labs.remove(l.id)} aria-label="Delete result" className="text-ink-3 hover:text-danger"><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-ink-3">For your records only. The app doesn&apos;t interpret results. Discuss them with your clinician.</p>
      </Card>

      <SleepSheet open={log} onClose={() => setLog(false)} />
      <LabSheet open={lab} onClose={() => setLab(false)} />
      <p className="mt-6 text-center text-xs text-ink-3"><Link href="/learn/stress" className="underline">Stress management tools</Link></p>
    </div>
  );
}

function Stat({ label, v, unit, dp = 1 }: { label: string; v: number | null; unit: string; dp?: number }) {
  return (
    <Card className="p-4">
      <p className="num text-[26px] font-semibold leading-none">{fmt(v, dp)}<span className="text-[13px] font-normal text-ink-3">{v === null ? "" : unit}</span></p>
      <p className="mt-1.5 text-[12px] text-ink-3">{label} (7d)</p>
    </Card>
  );
}

function LabSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const labs = useTable("lab_results");
  const toast = useToast();
  const [f, setF] = useState({ date: today(), test: "", value: "", unit: "", reference_range: "", clinician_note: "" });
  const save = async () => {
    if (!f.test.trim() || !f.value.trim()) return toast("Test name and value are required.", "err");
    await labs.insert(f);
    toast("Result saved");
    setF({ date: today(), test: "", value: "", unit: "", reference_range: "", clinician_note: "" });
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="Add lab result" footer={<Button size="lg" className="w-full" onClick={save}>Save</Button>}>
      <div className="space-y-4">
        <Field label="Test"><Input value={f.test} onChange={(e) => setF({ ...f, test: e.target.value })} placeholder="e.g. Total testosterone" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Value"><Input value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></Field>
          <Field label="Unit"><Input value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} placeholder="nmol/L" /></Field>
        </div>
        <Field label="Reference range (as on the report)"><Input value={f.reference_range} onChange={(e) => setF({ ...f, reference_range: e.target.value })} /></Field>
        <Field label="Clinician's note"><Textarea value={f.clinician_note} onChange={(e) => setF({ ...f, clinician_note: e.target.value })} /></Field>
        <Field label="Date"><Input type="date" value={f.date} max={today()} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Notice>Recorded for your reference only. Vitality doesn&apos;t diagnose or interpret results.</Notice>
      </div>
    </Sheet>
  );
}
