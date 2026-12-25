"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { cn, fmtDate } from "@/lib/util";

/** Circular progress ring with an optional thin outer arc, as in the reference design. */
export function Ring({ value, max, size = 200, stroke = 14, children, outer, label }: { value: number; max: number; size?: number; stroke?: number; children?: ReactNode; outer?: number; label: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const r = (size - stroke) / 2 - 14;
  const c = 2 * Math.PI * r;
  const R = size / 2 - 3;
  const C = 2 * Math.PI * R;
  const outerPct = outer === undefined ? null : Math.max(0, Math.min(1, outer));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(pct * 100)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={4} strokeDasharray={`${C * 0.62} ${C}`} strokeLinecap="round" transform={`rotate(150 ${size / 2} ${size / 2})`} />
        {outerPct !== null && (
          <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="#3975FF" strokeWidth={5} strokeLinecap="round" strokeDasharray={`${C * 0.3 * (mounted ? outerPct : 0)} ${C}`} transform={`rotate(-30 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dasharray 1s cubic-bezier(.2,.8,.2,1)" }} />
        )}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#24272e" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={mounted ? c * (1 - pct) : c}
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)" }}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#548BFF" />
            <stop offset="100%" stopColor="#3975FF" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

export function MiniRing({ value, max, size = 56, label, children }: { value: number; max: number; size?: number; label: string; children?: ReactNode }) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${Math.round(pct * 100)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={5} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={pct >= 1 ? "#38C98A" : "#3975FF"} strokeWidth={5} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset .8s ease" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export interface Point {
  date: string;
  value: number;
}

/** Line chart with dotted drop-lines and a floating latest-value tag. Purely data-driven. */
export function LineChart({ series, height = 170, unit = "", secondary, dp = 1, className }: { series: Point[]; height?: number; unit?: string; secondary?: { points: Point[]; label: string }; dp?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const [sel, setSel] = useState<number | null>(null);
  const W = 340;
  const H = height;
  const pad = { l: 8, r: 8, t: 34, b: 22 };
  const pts = useMemo(() => [...series].sort((a, b) => a.date.localeCompare(b.date)), [series]);
  if (pts.length < 2) return null;
  const all = [...pts, ...(secondary?.points ?? [])];
  const t0 = new Date(pts[0].date).getTime();
  const t1 = Math.max(new Date(pts.at(-1)!.date).getTime(), t0 + 86400000);
  let lo = Math.min(...all.map((p) => p.value));
  let hi = Math.max(...all.map((p) => p.value));
  if (hi - lo < 1) {
    lo -= 0.5;
    hi += 0.5;
  }
  const span = hi - lo;
  lo -= span * 0.15;
  hi += span * 0.1;
  const x = (d: string) => pad.l + ((new Date(d).getTime() - t0) / (t1 - t0)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const path = (ps: Point[]) => ps.map((p, k) => `${k ? "L" : "M"}${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const active = sel ?? pts.length - 1;
  const ap = pts[active];
  const ax = x(ap.date);
  const ay = y(ap.value);
  const tagX = Math.max(34, Math.min(W - 34, ax));
  const dots = pts.length <= 14 ? pts : pts.filter((_, k) => k % Math.ceil(pts.length / 10) === 0 || k === pts.length - 1);
  return (
    <div className={cn("relative", className)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={`Chart: ${pts.length} entries, latest ${ap.value}${unit}`}>
        <defs>
          <linearGradient id={`fill${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3975FF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#3975FF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {dots.map((p) => (
          <line key={"d" + p.date} x1={x(p.date)} x2={x(p.date)} y1={y(p.value)} y2={H - pad.b} stroke="#3975FF" strokeOpacity="0.35" strokeDasharray="2 4" />
        ))}
        <path d={`${path(pts)} L${x(pts.at(-1)!.date)},${H - pad.b} L${x(pts[0].date)},${H - pad.b} Z`} fill={`url(#fill${id})`} />
        {secondary && secondary.points.length > 1 && <path d={path([...secondary.points].sort((a, b) => a.date.localeCompare(b.date)))} fill="none" stroke="#A1A5AF" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 4" />}
        <path d={path(pts)} fill="none" stroke="#3975FF" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
        {dots.map((p) => (
          <circle key={p.date} cx={x(p.date)} cy={y(p.value)} r="3.5" fill="#090A0D" stroke="#548BFF" strokeWidth="1.5" />
        ))}
        <line x1={ax} x2={ax} y1={ay} y2={H - pad.b} stroke="#548BFF" strokeWidth="1" />
        <circle cx={ax} cy={ay} r="5" fill="#3975FF" stroke="#fff" strokeWidth="2" />
        <g transform={`translate(${tagX},${Math.max(14, ay - 22)})`}>
          <rect x="-32" y="-12" width="64" height="24" rx="12" fill="#202329" stroke="rgba(255,255,255,0.14)" />
          <text textAnchor="middle" y="4" fontSize="11" fill="#fff" className="num">
            {ap.value.toFixed(dp)}
            {unit}
          </text>
        </g>
        <text x={pad.l} y={H - 4} fontSize="10" fill="#696E79">
          {fmtDate(pts[0].date)}
        </text>
        <text x={W - pad.r} y={H - 4} fontSize="10" fill="#696E79" textAnchor="end">
          {fmtDate(pts.at(-1)!.date)}
        </text>
        {/* hit areas */}
        {pts.map((p, k) => (
          <rect key={"h" + p.date + k} x={x(p.date) - 10} y={0} width={20} height={H} fill="transparent" onMouseEnter={() => setSel(k)} onClick={() => setSel(k)} />
        ))}
      </svg>
      {secondary && (
        <div className="mt-2 flex gap-4 text-[11px] text-ink-3">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-blue" /> Daily</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 border-t border-dashed border-ink-2" /> {secondary.label}</span>
        </div>
      )}
      <p className="sr-only">Selected {fmtDate(ap.date)}: {ap.value}{unit}</p>
    </div>
  );
}

/** Rounded column chart. Tap a bar to select it; the selected bar turns blue with a value tag. */
export function BarChart({ bars, unit = "", height = 180, dp = 0, target }: { bars: { label: string; value: number | null; key: string }[]; unit?: string; height?: number; dp?: number; target?: number }) {
  const lastWithValue = [...bars].map((b, k) => (b.value ? k : -1)).filter((k) => k >= 0).at(-1) ?? bars.length - 1;
  const [sel, setSel] = useState<number>(lastWithValue);
  const max = Math.max(1, target ?? 0, ...bars.map((b) => b.value ?? 0)) * 1.1;
  return (
    <div>
      <div className="relative flex items-end gap-2" style={{ height }}>
        {target ? (
          <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/15" style={{ bottom: `${(target / max) * 100}%` }}>
            <span className="absolute -top-4 right-0 text-[10px] text-ink-3">target</span>
          </div>
        ) : null}
        {bars.map((b, k) => {
          const h = b.value ? Math.max(8, (b.value / max) * 100) : 6;
          const on = k === sel && !!b.value;
          return (
            <button key={b.key} onClick={() => setSel(k)} className="relative flex h-full flex-1 flex-col justify-end" aria-label={`${b.label}: ${b.value ?? "no data"}${unit}`} aria-pressed={on}>
              {on && (
                <span className="glass num absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px]" style={{ bottom: `calc(${h}% + 10px)` }}>
                  {b.value!.toLocaleString("en-ZA", { maximumFractionDigits: dp })}
                  {unit}
                </span>
              )}
              {on && <span className="absolute left-1/2 z-10 size-2.5 -translate-x-1/2 rounded-full border-2 border-white bg-blue" style={{ bottom: `calc(${h}% - 5px)` }} />}
              <span
                className={cn("block w-full rounded-[14px] transition-all duration-500", on ? "bg-blue" : b.value ? "bg-elevated hover:bg-[#2a2e36]" : "bg-white/[0.04]")}
                style={{ height: `${h}%`, boxShadow: on ? "0 10px 30px -10px rgba(57,117,255,.7)" : "inset 0 1px 0 rgba(255,255,255,.06)" }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex gap-2">
        {bars.map((b) => (
          <span key={b.key} className="flex-1 text-center text-[11px] text-ink-3">
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Sparkline({ values, width = 80, height = 28 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const rng = hi - lo || 1;
  const d = values.map((v, k) => `${k ? "L" : "M"}${((k / (values.length - 1)) * width).toFixed(1)},${(height - 3 - ((v - lo) / rng) * (height - 6)).toFixed(1)}`).join(" ");
  return (
    <svg width={width} height={height} aria-hidden>
      <path d={d} fill="none" stroke="#3975FF" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
