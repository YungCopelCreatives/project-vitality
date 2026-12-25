"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import type { Exercise } from "@/lib/types";
import { EXERCISES, EQUIPMENT_LABEL } from "@/lib/data/exercises";
import { Badge, FilterPills, Input, Notice, PageHeader } from "@/components/ui/primitives";
import { Sheet } from "@/components/ui/sheet";

type F = "all" | Exercise["pattern"];
const FILTERS: { value: F; label: string }[] = [
  { value: "all", label: "All" }, { value: "squat", label: "Squat" }, { value: "hinge", label: "Hinge" }, { value: "push", label: "Push" }, { value: "pull", label: "Pull" },
  { value: "lunge", label: "Lunge" }, { value: "core", label: "Core" }, { value: "carry", label: "Carry" }, { value: "cardio", label: "Cardio" },
];

export default function Library() {
  const [q, setQ] = useState("");
  const [f, setF] = useState<F>("all");
  const [sel, setSel] = useState<Exercise | null>(null);
  const list = EXERCISES.filter((e) => (f === "all" || e.pattern === f) && (e.name + e.muscles.join(" ")).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="pt-6 lg:pt-0">
      <Link href="/training" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Training</Link>
      <PageHeader title="Exercise library" sub={`${EXERCISES.length} exercises with instructions`} />
      <div className="relative mb-4">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exercises or muscles" className="pl-11" aria-label="Search exercises" />
      </div>
      <FilterPills label="Movement" value={f} onChange={setF} options={FILTERS} />
      {f === "core" && <div className="mt-4"><Notice>Core training builds abdominal strength and protects your back. It doesn&apos;t directly burn belly fat. That comes from overall fat loss.</Notice></div>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e) => (
          <button key={e.id} onClick={() => setSel(e)} className="card p-4 text-left transition hover:bg-elevated">
            <p className="font-medium">{e.name}</p>
            <p className="text-[12px] text-ink-3">{e.muscles.join(", ")}</p>
            <div className="mt-2 flex flex-wrap gap-1.5"><Badge>{e.difficulty}</Badge><Badge>{e.default_sets} × {e.default_reps}</Badge></div>
          </button>
        ))}
      </div>
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ""}>
        {sel && (
          <div className="space-y-4 pb-2">
            <div className="flex flex-wrap gap-1.5"><Badge tone="blue">{sel.pattern}</Badge><Badge>{sel.difficulty}</Badge>{sel.equipment.map((q) => <Badge key={q}>{EQUIPMENT_LABEL[q]}</Badge>)}</div>
            <p className="text-[14px] text-ink-2">Targets: {sel.muscles.join(", ")}</p>
            <p className="text-[14px] text-ink-2">Default: {sel.default_sets} sets × {sel.default_reps}{sel.rest_s ? `, rest ${sel.rest_s}s` : ""}</p>
            <ol className="list-decimal space-y-2 pl-5 text-[15px]">{sel.instructions.map((s) => <li key={s}>{s}</li>)}</ol>
            {sel.cue && <Notice tone="warning">{sel.cue}</Notice>}
            <p className="text-xs text-ink-3">Video and illustration references can be added per exercise later. No paid video service is used.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}
