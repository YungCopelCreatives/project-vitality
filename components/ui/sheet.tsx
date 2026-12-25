"use client";

import { X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "./primitives";
import { cn } from "@/lib/util";

/** Bottom sheet on mobile, centred dialog on desktop. Esc and backdrop close it; focus moves inside. */
export function Sheet({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    setTimeout(() => ref.current?.querySelector<HTMLElement>("input,select,textarea,button:not([data-close])")?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center lg:items-center" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-up" onClick={onClose} />
      <div
        ref={ref}
        className={cn(
          "relative flex max-h-[92dvh] w-full flex-col border border-line bg-[#15171b] animate-sheet lg:animate-fade-up",
          "rounded-t-[30px] lg:rounded-[30px]",
          wide ? "lg:max-w-2xl" : "lg:max-w-lg",
        )}
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20 lg:hidden" />
        <div className="flex items-center justify-between px-6 pb-2 pt-4">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <button data-close onClick={onClose} aria-label="Close" className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-white/5 hover:text-ink">
            <X size={20} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-4 pt-2">{children}</div>
        {footer && <div className="pb-safe border-t border-line px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

type ConfirmOpts = { title: string; body: string; confirm?: string; danger?: boolean };
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);
const ToastCtx = createContext<(msg: string, tone?: "ok" | "err") => void>(() => {});

export function useConfirm() {
  return useContext(ConfirmCtx);
}
export function useToast() {
  return useContext(ToastCtx);
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const [toasts, setToasts] = useState<{ id: number; msg: string; tone: "ok" | "err" }[]>([]);
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), []);
  const toast = useCallback((msg: string, tone: "ok" | "err" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const close = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  return (
    <ConfirmCtx.Provider value={confirm}>
      <ToastCtx.Provider value={toast}>
        {children}
        <Sheet
          open={!!state}
          onClose={() => close(false)}
          title={state?.title ?? ""}
          footer={
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button variant={state?.danger ? "danger" : "primary"} className="flex-1" onClick={() => close(true)}>
                {state?.confirm ?? "Confirm"}
              </Button>
            </div>
          }
        >
          <p className="text-[15px] text-ink-2">{state?.body}</p>
        </Sheet>
        <div className="pointer-events-none fixed inset-x-0 top-4 z-[70] flex flex-col items-center gap-2 px-4" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={cn("glass animate-fade-up rounded-full px-5 py-3 text-sm shadow-xl", t.tone === "err" && "border-danger/40 text-danger")}>
              {t.msg}
            </div>
          ))}
        </div>
      </ToastCtx.Provider>
    </ConfirmCtx.Provider>
  );
}
