"use client";

import Link from "next/link";
import { ArrowLeft, Bot, Download, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { usePreferences, useTable } from "@/lib/hooks";
import { EXPORT_TABLES, exportAll, exportTableCSV } from "@/lib/export";
import { backend, wipeEverything } from "@/lib/store";
import { useAuth } from "@/components/auth";
import { Button, Card, Notice, PageHeader, SectionHeading, Toggle } from "@/components/ui/primitives";
import { useConfirm, useToast } from "@/components/ui/sheet";

export default function Privacy() {
  const { prefs, save } = usePreferences();
  const wellness = useTable("wellness_entries");
  const pelvic = useTable("pelvic_floor_sessions");
  const photos = useTable("progress_photos");
  const { mode } = useAuth();
  const confirm = useConfirm();
  const toast = useToast();

  const deleteSensitive = async () => {
    if (!(await confirm({ title: "Delete all Men's Performance data?", body: `This permanently deletes ${wellness.rows.length} check-ins and ${pelvic.rows.length} pelvic-floor sessions.`, confirm: "Delete permanently", danger: true }))) return;
    for (const r of wellness.rows) await wellness.remove(r.id);
    for (const r of pelvic.rows) await pelvic.remove(r.id);
    toast("Sensitive data deleted");
  };

  const deletePhotos = async () => {
    if (!(await confirm({ title: "Delete all photos?", body: `This permanently deletes ${photos.rows.length} progress photos and withdraws photo consent.`, confirm: "Delete photos", danger: true }))) return;
    for (const p of photos.rows) {
      await backend.deletePhoto(p.storage_path).catch(() => {});
      await photos.remove(p.id);
    }
    await save({ photo_consent_at: null });
    toast("Photos deleted");
  };

  const deleteAll = async () => {
    if (!(await confirm({ title: mode === "cloud" ? "Delete your account?" : "Erase all data?", body: mode === "cloud" ? "Your account, every record and every photo will be permanently deleted. This can't be undone. Consider exporting first." : "Everything stored on this device will be erased. This can't be undone.", confirm: "Delete everything", danger: true }))) return;
    try {
      await wipeEverything();
      Object.keys(localStorage).filter((k) => k.startsWith("vitality")).forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
      window.location.href = "/";
    } catch (e) {
      toast((e as Error).message, "err");
    }
  };

  return (
    <div className="mx-auto max-w-xl pt-6 lg:pt-0">
      <Link href="/profile" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Profile</Link>
      <PageHeader title="Privacy" sub="Designed with South Africa's POPIA in mind." />

      <Notice icon={ShieldCheck}>
        {mode === "cloud" ? "Your data sits in a database protected by row-level security, so only your signed-in account can read it. Photos are in private storage and opened with short-lived links." : "You're in device mode: everything is stored on this device only and is never uploaded."} No advertising, no trackers, no selling of data.
      </Notice>

      <SectionHeading title="Men's Performance" />
      <Card className="divide-y divide-line py-1">
        <Toggle checked={prefs.performance_enabled} onChange={(v) => save({ performance_enabled: v, performance_consent_at: v ? new Date().toISOString() : prefs.performance_consent_at })} label="Private tracking on" desc="Turning it off hides the area. Your data stays until you delete it." />
        <Toggle checked={prefs.performance_lock} onChange={(v) => save({ performance_lock: v })} label="Hide until opened" desc="Needs a tap to reveal each time you open the app" />
        <Toggle checked={prefs.show_wellness_on_home} onChange={(v) => save({ show_wellness_on_home: v })} label="Show a summary on my home screen" desc="Off by default. Avoid on shared screens" />
        <div className="py-3"><Button variant="danger" size="sm" icon={Trash2} onClick={deleteSensitive}>Delete all performance data</Button></div>
      </Card>

      <SectionHeading title="Photos" />
      <Card className="space-y-3">
        <p className="text-[14px] text-ink-2">{prefs.photo_consent_at ? `Photo consent given ${new Date(prefs.photo_consent_at).toLocaleDateString("en-ZA")}.` : "Photo consent not given."} Photos are resized on your device and location data is removed. They&apos;re never analysed.</p>
        <Button variant="danger" size="sm" icon={Trash2} onClick={deletePhotos} disabled={!photos.rows.length && !prefs.photo_consent_at}>Delete photos and withdraw consent</Button>
      </Card>

      <SectionHeading title="AI" />
      <Card className="flex gap-3">
        <Bot className="mt-0.5 shrink-0 text-ink-3" size={20} />
        <p className="text-[14px] text-ink-2">No AI service is connected. Coaching uses fixed rules on your device. If optional AI is ever added, it'll be off by default, keys will stay on the server, and sensitive health data will never be sent without your explicit consent.</p>
      </Card>

      <section id="export">
        <SectionHeading title="Data export" sub="Get a copy of everything you've recorded" />
        <Card className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" icon={Download} onClick={() => exportAll(false)}>Export all (JSON)</Button>
            <Button size="sm" variant="secondary" icon={Lock} onClick={() => exportAll(true)}>Include private data</Button>
          </div>
          <details>
            <summary className="cursor-pointer text-[14px] text-ink-2">Export a single table as CSV</summary>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {EXPORT_TABLES.filter((t) => !t.sensitive || prefs.performance_enabled).map((t) => (
                <button key={t.table} onClick={() => exportTableCSV(t.table)} className="rounded-xl border border-line px-3 py-2 text-left text-[13px] hover:bg-white/5">{t.label}</button>
              ))}
            </div>
          </details>
          <p className="text-xs text-ink-3">Photos aren&apos;t included in exports. Download them individually if you need them.</p>
        </Card>
      </section>

      <section id="delete">
        <SectionHeading title={mode === "cloud" ? "Account deletion" : "Erase data"} />
        <Card className="space-y-3">
          <p className="text-[14px] text-ink-2">Permanently removes {mode === "cloud" ? "your account, all records and all photos from the server" : "everything stored on this device"}.</p>
          <Button variant="danger" icon={Trash2} onClick={deleteAll}>{mode === "cloud" ? "Delete my account" : "Erase all data"}</Button>
        </Card>
      </section>

      <p className="text-center text-sm text-ink-3">
        <Link href="/privacy-policy" className="hover:text-ink">Privacy policy</Link> · <Link href="/terms" className="hover:text-ink">Terms of use</Link>
      </p>
    </div>
  );
}
