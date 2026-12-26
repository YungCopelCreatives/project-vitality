"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Info } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/util";

export function Card({ className, children, elevated, ...rest }: { className?: string; children: ReactNode; elevated?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(elevated ? "card-elevated" : "card", "p-5 animate-fade-up", className)} {...rest}>
      {children}
    </div>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "md" | "lg" | "sm"; icon?: LucideIcon };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = "primary", size = "md", icon: Icon, className, children, ...rest }, ref) {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-150 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue",
        size === "lg" && "h-14 px-7 text-[17px]",
        size === "md" && "h-11 px-5 text-[15px]",
        size === "sm" && "h-9 px-4 text-sm",
        variant === "primary" && "bg-blue text-white hover:bg-blue-hi shadow-[0_8px_24px_-8px_rgba(57,117,255,0.6)]",
        variant === "secondary" && "border border-line bg-white/[0.03] text-ink hover:bg-white/[0.07]",
        variant === "ghost" && "text-ink-2 hover:text-ink hover:bg-white/5",
        variant === "danger" && "bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25",
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === "lg" ? 20 : 18} strokeWidth={2} />}
      {children}
    </button>
  );
});

export function IconButton({ icon: Icon, label, className, href, ...rest }: { icon: LucideIcon; label: string; href?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cn("grid size-12 place-items-center rounded-full glass text-ink transition hover:bg-white/10 active:scale-95", className);
  if (href)
    return (
      <Link href={href} aria-label={label} className={cls}>
        <Icon size={20} strokeWidth={1.75} />
      </Link>
    );
  return (
    <button aria-label={label} className={cls} {...rest}>
      <Icon size={20} strokeWidth={1.75} />
    </button>
  );
}

export function IconCircle({ icon: Icon, tone = "default", size = 40 }: { icon: LucideIcon; tone?: "default" | "blue" | "success" | "warning" | "danger"; size?: number }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full border border-line",
        tone === "default" && "bg-white/[0.04] text-ink",
        tone === "blue" && "bg-blue text-white border-transparent",
        tone === "success" && "bg-success/15 text-success",
        tone === "warning" && "bg-warning/15 text-warning",
        tone === "danger" && "bg-danger/15 text-danger",
      )}
      style={{ width: size, height: size }}
    >
      <Icon size={size * 0.45} strokeWidth={1.75} />
    </span>
  );
}

export function FilterPills<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-12 shrink-0 rounded-full px-6 text-[15px] font-medium transition-all",
            o.value === value ? "bg-blue text-white shadow-[0_8px_24px_-10px_rgba(57,117,255,0.8)]" : "bg-card text-ink border border-line hover:bg-elevated",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SectionHeading({ title, action, href, sub }: { title: string; action?: string; href?: string; sub?: string }) {
  return (
    <div className="mb-3 mt-8 flex items-end justify-between gap-3 first:mt-0">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {sub && <p className="text-sm text-ink-3">{sub}</p>}
      </div>
      {href && action && (
        <Link href={href} className="text-sm font-medium text-blue-hi hover:text-white">
          {action}
        </Link>
      )}
    </div>
  );
}

export function PageHeader({ title, sub, right, eyebrow, stack }: { title: ReactNode; sub?: string; right?: ReactNode; eyebrow?: ReactNode; stack?: boolean }) {
  return (
    <header className={cn("mb-6 flex justify-between gap-4", stack ? "flex-col sm:flex-row sm:items-start" : "items-start")}>
      <div>
        {eyebrow}
        <h1 className="text-[34px] font-semibold leading-[1.08] tracking-[-0.025em] lg:text-[40px]">{title}</h1>
        {sub && <p className="mt-1.5 text-[15px] text-ink-2">{sub}</p>}
      </div>
      {right && <div className="flex shrink-0 gap-2">{right}</div>}
    </header>
  );
}

export function CardTitle({ icon, title, sub, href, right }: { icon?: LucideIcon; title: string; sub?: string; href?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      {icon && <IconCircle icon={icon} size={44} />}
      <div className="min-w-0 flex-1">
        <h3 className="text-[17px] font-semibold leading-tight">{title}</h3>
        {sub && <p className="text-[13px] text-ink-3">{sub}</p>}
      </div>
      {right}
      {href && (
        <Link href={href} aria-label={`Open ${title}`} className="grid size-11 place-items-center rounded-full border border-line text-ink-2 transition hover:bg-white/5 hover:text-ink">
          <ArrowUpRight size={18} />
        </Link>
      )}
    </div>
  );
}

export function Metric({ value, unit, label, size = "lg", className }: { value: ReactNode; unit?: string; label?: string; size?: "xl" | "lg" | "md"; className?: string }) {
  return (
    <div className={className}>
      <div className="flex items-baseline gap-1.5">
        <span className={cn("num font-semibold", size === "xl" && "text-[52px] leading-none", size === "lg" && "text-[36px] leading-none", size === "md" && "text-2xl leading-none")}>{value}</span>
        {unit && <span className="text-[15px] text-ink-2">{unit}</span>}
      </div>
      {label && <p className="mt-1.5 text-[13px] text-ink-3">{label}</p>}
    </div>
  );
}

export function Trend({ value, unit = "", goodWhen = "down", dp = 1 }: { value: number | null; unit?: string; goodWhen?: "down" | "up" | "neutral"; dp?: number }) {
  if (value === null || Number.isNaN(value)) return <span className="text-[13px] text-ink-3">No change yet</span>;
  const r = Math.round(value * 10 ** dp) / 10 ** dp;
  const good = goodWhen === "neutral" ? null : goodWhen === "down" ? r < 0 : r > 0;
  const arrow = r > 0 ? "▲" : r < 0 ? "▼" : "●";
  return (
    <span className={cn("num inline-flex items-center gap-1 text-[13px] font-medium", r === 0 || good === null ? "text-ink-2" : good ? "text-success" : "text-warning")}>
      <span className="text-[9px]">{arrow}</span>
      {r > 0 ? "+" : r < 0 ? "−" : ""}
      {Math.abs(r).toLocaleString("en-ZA")}
      {unit}
    </span>
  );
}

export function ProgressBar({ value, max, tone = "blue", label, showValue }: { value: number; max: number; tone?: "blue" | "success" | "warning"; label?: string; showValue?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div>
      {(label || showValue) && (
        <div className="mb-1.5 flex justify-between text-[13px]">
          <span className="text-ink-2">{label}</span>
          <span className="num text-ink">{showValue}</span>
        </div>
      )}
      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div
          className={cn("h-full rounded-full transition-[width] duration-700 ease-out", tone === "blue" && "bg-blue", tone === "success" && "bg-success", tone === "warning" && "bg-warning")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string | null; children: ReactNode; htmlFor?: string }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-1.5 block text-[13px] font-medium text-ink-2">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-ink-3">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-xs text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

const inputCls =
  "h-12 w-full rounded-2xl border border-line bg-bg-2 px-4 text-[16px] text-ink placeholder:text-ink-3 outline-none transition focus:border-blue/70 focus:ring-4 focus:ring-blue/15 aria-[invalid=true]:border-danger/70";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { suffix?: string }>(function Input({ suffix, className, ...rest }, ref) {
  if (!suffix) return <input ref={ref} className={cn(inputCls, className)} {...rest} />;
  return (
    <div className="relative">
      <input ref={ref} className={cn(inputCls, "pr-14", className)} {...rest} />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-3">{suffix}</span>
    </div>
  );
});

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(inputCls, "appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 fill=%22none%22 stroke=%22%23A1A5AF%22 stroke-width=%222%22><path d=%22M2 4l4 4 4-4%22/></svg>')] bg-[length:12px] bg-[right_16px_center] bg-no-repeat pr-10", className)} {...rest}>
      {children}
    </select>
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputCls, "h-auto min-h-24 py-3", props.className)} />;
}

export function Rating({ value, onChange, label, low = "Low", high = "High", allowSkip = true }: { value: number | null; onChange: (v: number | null) => void; label: string; low?: string; high?: string; allowSkip?: boolean }) {
  return (
    <fieldset>
      <legend className="mb-2 flex w-full justify-between text-[13px] font-medium text-ink-2">
        <span>{label}</span>
        {allowSkip && value !== null && (
          <button type="button" className="text-xs text-ink-3 hover:text-ink" onClick={() => onChange(null)}>
            Skip
          </button>
        )}
      </legend>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            aria-pressed={value === n}
            aria-label={`${label}: ${n} of 5`}
            onClick={() => onChange(n)}
            className={cn("h-11 flex-1 rounded-2xl border text-[15px] font-medium transition", value === n ? "border-transparent bg-blue text-white" : "border-line bg-bg-2 text-ink-2 hover:text-ink")}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-ink-3">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </fieldset>
  );
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
      <span>
        <span className="block text-[15px]">{label}</span>
        {desc && <span className="block text-[13px] text-ink-3">{desc}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn("relative h-7 w-12 shrink-0 rounded-full transition", checked ? "bg-blue" : "bg-white/15")}
      >
        <span className={cn("absolute top-0.5 size-6 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </label>
  );
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span className="mb-3 grid size-14 place-items-center rounded-full border border-line bg-white/[0.03] text-ink-2">
        <Icon size={24} strokeWidth={1.5} />
      </span>
      <p className="font-medium">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-ink-3">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-[22px]", className)} aria-hidden />;
}

export function Notice({ children, tone = "info", icon: Icon = Info }: { children: ReactNode; tone?: "info" | "warning" | "danger" | "success"; icon?: LucideIcon }) {
  return (
    <div
      className={cn(
        "flex gap-3 rounded-2xl border p-4 text-[13px] leading-relaxed",
        tone === "info" && "border-line bg-white/[0.03] text-ink-2",
        tone === "warning" && "border-warning/30 bg-warning/10 text-warning",
        tone === "danger" && "border-danger/30 bg-danger/10 text-danger",
        tone === "success" && "border-success/30 bg-success/10 text-success",
      )}
    >
      <Icon size={18} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "blue" | "success" | "warning" }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-3 text-xs font-medium",
        tone === "default" && "bg-white/[0.07] text-ink-2",
        tone === "blue" && "bg-blue/15 text-blue-hi",
        tone === "success" && "bg-success/15 text-success",
        tone === "warning" && "bg-warning/15 text-warning",
      )}
    >
      {children}
    </span>
  );
}

export function GlassPill({ icon: Icon, label, value, className }: { icon: LucideIcon; label: string; value?: string; className?: string }) {
  return (
    <div className={cn("glass inline-flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4", className)}>
      <span className="grid size-9 place-items-center rounded-full border border-white/15 bg-black/30">
        <Icon size={17} strokeWidth={1.75} />
      </span>
      <span className="text-[15px] font-medium">
        {value ? <span className="num mr-1">{value}</span> : null}
        <span className={value ? "text-ink-2 text-[13px]" : ""}>{label}</span>
      </span>
    </div>
  );
}
