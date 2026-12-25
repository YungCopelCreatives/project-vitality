"use client";

import Link from "next/link";
import { use } from "react";
import { ArrowLeft } from "lucide-react";
import { ARTICLE_BY_SLUG } from "@/lib/data/learn";
import { usePreferences } from "@/lib/hooks";
import { Notice } from "@/components/ui/primitives";

export default function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const a = ARTICLE_BY_SLUG.get(slug);
  const { prefs, loading } = usePreferences();
  if (!a) return <div className="py-16 text-center text-ink-2">Guide not found. <Link href="/learn" className="text-blue-hi">All guides</Link></div>;
  if (loading) return null;
  if (a.private && !prefs.performance_enabled) return <div className="py-16 text-center text-ink-2">This guide is in the private Men&apos;s Performance area. <Link href="/performance" className="text-blue-hi">Open it</Link></div>;
  return (
    <article className="mx-auto max-w-2xl pt-6 lg:pt-0">
      <Link href={a.private ? "/performance" : "/learn"} className="mb-6 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Back</Link>
      <p className="text-sm text-blue-hi">{a.minutes} min read</p>
      <h1 className="mt-1 text-[34px] font-semibold leading-tight tracking-tight">{a.title}</h1>
      <p className="mt-2 text-lg text-ink-2">{a.summary}</p>
      <div className="mt-8 space-y-8">
        {a.sections.map((s) => (
          <section key={s.h}>
            <h2 className="text-xl font-semibold">{s.h}</h2>
            {s.p.map((p) => <p key={p} className="mt-3 text-[16px] leading-relaxed text-ink-2">{p}</p>)}
          </section>
        ))}
      </div>
      <div className="mt-10"><Notice>General education, not medical advice. Project Vitality is a wellness tool and doesn&apos;t diagnose or treat conditions.</Notice></div>
    </article>
  );
}
