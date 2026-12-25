"use client";

import Link from "next/link";
import { BookOpen, ChevronRight, Lock } from "lucide-react";
import { ARTICLES } from "@/lib/data/learn";
import { usePreferences } from "@/lib/hooks";
import { PageHeader, SectionHeading } from "@/components/ui/primitives";

const GROUPS = [
  { id: "body", title: "Body and training" },
  { id: "recovery", title: "Recovery" },
  { id: "performance", title: "Men's performance" },
] as const;

export default function Learn() {
  const { prefs } = usePreferences();
  return (
    <div className="pt-6 lg:pt-0">
      <PageHeader title="Learn" sub="Short, evidence-based guides." />
      {GROUPS.map((g) => {
        const list = ARTICLES.filter((a) => a.group === g.id && (!a.private || prefs.performance_enabled));
        if (g.id === "performance" && !prefs.performance_enabled)
          return (
            <section key={g.id}>
              <SectionHeading title={g.title} />
              <Link href="/performance" className="card flex items-center gap-4 p-4 text-ink-2 hover:bg-elevated"><Lock size={18} /> Turn on Men&apos;s Performance to see these guides.</Link>
            </section>
          );
        return (
          <section key={g.id}>
            <SectionHeading title={g.title} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((a) => (
                <Link key={a.slug} href={`/learn/${a.slug}`} className="card flex items-center gap-4 p-4 transition hover:bg-elevated">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line"><BookOpen size={18} /></span>
                  <span className="min-w-0 flex-1"><span className="block font-medium">{a.title}</span><span className="block text-[12px] text-ink-3">{a.minutes} min · {a.summary}</span></span>
                  <ChevronRight size={18} className="text-ink-3" />
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
