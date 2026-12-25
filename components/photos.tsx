"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, ImageOff, Lock, SplitSquareHorizontal, Trash2 } from "lucide-react";
import type { ProgressPhoto } from "@/lib/types";
import { backend } from "@/lib/store";
import { usePreferences, useTable } from "@/lib/hooks";
import { fmtDate, today, cn } from "@/lib/util";
import { Button, EmptyState, Field, Input, Notice, Select } from "./ui/primitives";
import { Sheet, useConfirm, useToast } from "./ui/sheet";

const VIEWS: ProgressPhoto["view"][] = ["front", "side", "back"];

/** Downscale and re-encode on the device (strips EXIF/location) before storing. */
async function prepare(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  const max = 1400;
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Could not process image"))), "image/jpeg", 0.82));
}

export function PhotoImg({ path, alt, className }: { path: string; alt: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    backend.photoUrl(path).then((u) => {
      if (!live) return;
      if (u) setUrl(u);
      else setFailed(true);
    });
    return () => {
      live = false;
    };
  }, [path]);
  if (failed) return <div className={cn("grid place-items-center bg-white/[0.03] text-ink-3", className)}><ImageOff size={20} /></div>;
  if (!url) return <div className={cn("skeleton", className)} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={cn("object-cover", className)} loading="lazy" />;
}

export function ProgressPhotos() {
  const photos = useTable("progress_photos");
  const { prefs, save: savePrefs } = usePreferences();
  const toast = useToast();
  const confirm = useConfirm();
  const [upload, setUpload] = useState(false);
  const [compare, setCompare] = useState(false);
  const [view, setView] = useState<ProgressPhoto["view"]>("front");
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const byDate = useMemo(() => {
    const m = new Map<string, ProgressPhoto[]>();
    [...photos.rows].sort((a, b) => b.date.localeCompare(a.date)).forEach((p) => m.set(p.date, [...(m.get(p.date) ?? []), p]));
    return [...m.entries()];
  }, [photos.rows]);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Please choose an image file.", "err");
    if (f.size > 25 * 1024 * 1024) return toast("That image is over 25 MB.", "err");
    setBusy(true);
    try {
      const blob = await prepare(f);
      const path = await backend.putPhoto(blob, `${view}.jpg`);
      await photos.insert({ date, view, storage_path: path, note: null });
      toast("Photo saved privately");
      setUpload(false);
    } catch (e) {
      toast((e as Error).message, "err");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const del = async (p: ProgressPhoto) => {
    if (!(await confirm({ title: "Delete photo?", body: "This permanently removes the photo.", confirm: "Delete", danger: true }))) return;
    await backend.deletePhoto(p.storage_path).catch(() => {});
    await photos.remove(p.id);
  };

  if (!prefs.photo_consent_at)
    return (
      <div className="space-y-4">
        <Notice icon={Lock}>
          Progress photos are stored privately{backend.mode === "device" ? " on this device only" : " in your own private storage, which only your account can open"}. They&apos;re never analysed, shared or used to diagnose anything. Images are resized and location data is removed before saving.
        </Notice>
        <Button onClick={() => savePrefs({ photo_consent_at: new Date().toISOString() })}>I agree, enable progress photos</Button>
      </div>
    );

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button size="sm" icon={Camera} onClick={() => setUpload(true)}>Add photo</Button>
        <Button size="sm" variant="secondary" icon={SplitSquareHorizontal} onClick={() => setCompare(true)} disabled={byDate.length < 2}>Compare</Button>
      </div>
      {byDate.length === 0 ? (
        <EmptyState icon={Camera} title="No photos yet" body="Take front, side and back photos in the same light every 2–4 weeks. They often show change the scale misses." />
      ) : (
        <div className="space-y-5">
          {byDate.map(([d, ps]) => (
            <div key={d}>
              <p className="mb-2 text-[13px] text-ink-3">{fmtDate(d, { day: "numeric", month: "long", year: "numeric" })}</p>
              <div className="grid grid-cols-3 gap-2">
                {VIEWS.map((v) => {
                  const p = ps.find((x) => x.view === v);
                  return p ? (
                    <div key={v} className="group relative aspect-[3/4] overflow-hidden rounded-2xl">
                      <PhotoImg path={p.storage_path} alt={`${v} view, ${d}`} className="h-full w-full" />
                      <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] capitalize">{v}</span>
                      <button onClick={() => del(p)} aria-label={`Delete ${v} photo`} className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/60 text-ink-2 hover:text-danger">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <div key={v} className="grid aspect-[3/4] place-items-center rounded-2xl border border-dashed border-line text-[12px] capitalize text-ink-3">{v}</div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Sheet open={upload} onClose={() => setUpload(false)} title="Add progress photo">
        <div className="space-y-4 pb-2">
          <Field label="View">
            <Select value={view} onChange={(e) => setView(e.target.value as ProgressPhoto["view"])}>
              {VIEWS.map((v) => (
                <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>
              ))}
            </Select>
          </Field>
          <Field label="Date">
            <Input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <Button size="lg" className="w-full" icon={Camera} disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? "Saving…" : "Take or choose photo"}
          </Button>
          <p className="text-xs text-ink-3">Tip: same spot, same light, same time of day, relaxed posture.</p>
        </div>
      </Sheet>

      <CompareSheet open={compare} onClose={() => setCompare(false)} photos={photos.rows} />
    </div>
  );
}

function CompareSheet({ open, onClose, photos }: { open: boolean; onClose: () => void; photos: ProgressPhoto[] }) {
  const dates = [...new Set(photos.map((p) => p.date))].sort();
  const [a, setA] = useState(dates[0] ?? "");
  const [b, setB] = useState(dates.at(-1) ?? "");
  const [view, setView] = useState<ProgressPhoto["view"]>("front");
  const [mode, setMode] = useState<"side" | "slider">("side");
  const [pos, setPos] = useState(50);
  useEffect(() => {
    if (open) {
      setA(dates[0] ?? "");
      setB(dates.at(-1) ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const pa = photos.find((p) => p.date === a && p.view === view);
  const pb = photos.find((p) => p.date === b && p.view === view);
  return (
    <Sheet open={open} onClose={onClose} title="Before and after" wide>
      <div className="space-y-4 pb-2">
        <div className="grid grid-cols-3 gap-2">
          <Select value={a} onChange={(e) => setA(e.target.value)} aria-label="Before date">
            {dates.map((d) => <option key={d} value={d}>{fmtDate(d)}</option>)}
          </Select>
          <Select value={b} onChange={(e) => setB(e.target.value)} aria-label="After date">
            {dates.map((d) => <option key={d} value={d}>{fmtDate(d)}</option>)}
          </Select>
          <Select value={view} onChange={(e) => setView(e.target.value as ProgressPhoto["view"])} aria-label="View">
            {VIEWS.map((v) => <option key={v} value={v}>{v}</option>)}
          </Select>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant={mode === "side" ? "primary" : "secondary"} onClick={() => setMode("side")}>Side by side</Button>
          <Button size="sm" variant={mode === "slider" ? "primary" : "secondary"} onClick={() => setMode("slider")}>Slider</Button>
        </div>
        {!pa || !pb ? (
          <p className="rounded-2xl bg-white/[0.03] p-6 text-center text-sm text-ink-3">Both dates need a {view} photo to compare.</p>
        ) : mode === "side" ? (
          <div className="grid grid-cols-2 gap-2">
            {[pa, pb].map((p, k) => (
              <div key={p.id} className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                <PhotoImg path={p.storage_path} alt={`${k ? "After" : "Before"}: ${p.date}`} className="h-full w-full" />
                <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-1 text-xs">{k ? "After" : "Before"} · {fmtDate(p.date)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="relative mx-auto aspect-[3/4] max-w-sm overflow-hidden rounded-2xl">
              <PhotoImg path={pb.storage_path} alt="After" className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                <PhotoImg path={pa.storage_path} alt="Before" className="h-full w-full" />
              </div>
              <div className="absolute inset-y-0 w-0.5 bg-white" style={{ left: `${pos}%` }} />
            </div>
            <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="mt-3 w-full" aria-label="Comparison slider" />
          </div>
        )}
      </div>
    </Sheet>
  );
}
