import Link from "next/link";
import { CheckCircle2, HeartHandshake, Info, TriangleAlert, ChevronRight } from "lucide-react";
import type { Insight } from "@/lib/coach";
import { cn } from "@/lib/util";

const ICON = { good: CheckCircle2, info: Info, caution: TriangleAlert, care: HeartHandshake };

export function InsightCard({ insight }: { insight: Insight }) {
  const Icon = ICON[insight.tone];
  const body = (
    <div className={cn("flex gap-3.5 rounded-[22px] border p-4 transition", insight.href && "hover:bg-white/[0.03]", insight.tone === "caution" ? "border-warning/25 bg-warning/[0.06]" : insight.tone === "good" ? "border-success/25 bg-success/[0.06]" : "border-line bg-card")}>
      <Icon size={20} className={cn("mt-0.5 shrink-0", insight.tone === "good" && "text-success", insight.tone === "caution" && "text-warning", insight.tone === "info" && "text-blue-hi", insight.tone === "care" && "text-blue-hi")} />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{insight.title}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">{insight.body}</p>
      </div>
      {insight.href && <ChevronRight size={18} className="mt-0.5 shrink-0 text-ink-3" />}
    </div>
  );
  return insight.href ? <Link href={insight.href}>{body}</Link> : body;
}
