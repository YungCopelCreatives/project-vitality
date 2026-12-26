"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, BellRing } from "lucide-react";
import { usePreferences } from "@/lib/hooks";
import { REMINDERS } from "@/lib/reminders";
import { Button, Card, Input, Notice, PageHeader, Toggle } from "@/components/ui/primitives";
import { useToast } from "@/components/ui/sheet";
import { isNative, notificationPermission, requestNotificationPermission } from "@/lib/native";

export default function Notifications() {
  const { prefs, save } = usePreferences();
  const toast = useToast();
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  const native = isNative();
  useEffect(() => {
    if (native) void notificationPermission().then(setPerm);
    else setPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, [native]);

  const ask = async () => {
    if (native) {
      const p = await requestNotificationPermission();
      setPerm(p);
      if (p === "granted") {
        toast("Notifications allowed");
        void import("@/lib/native").then((n) => n.scheduleNativeReminders(prefs));
      }
      return;
    }
    if (typeof Notification === "undefined") return;
    const p = await Notification.requestPermission();
    setPerm(p);
    if (p === "granted") toast("Notifications allowed");
  };

  return (
    <div className="mx-auto max-w-xl pt-6 lg:pt-0">
      <Link href="/profile" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Profile</Link>
      <PageHeader title="Notifications" sub="Optional, discreet reminders." />
      {perm !== "granted" && (
        <Card className="mb-4 space-y-3">
          <p className="text-[14px] text-ink-2">{perm === "unsupported" ? "This browser doesn't support notifications. On iPhone, add Vitality to your home screen first (Share → Add to Home Screen)." : perm === "denied" ? "Notifications are blocked. Allow them in your browser or phone settings." : "Allow notifications so reminders can appear."}</p>
          {perm === "default" && <Button icon={BellRing} onClick={ask}>Allow notifications</Button>}
        </Card>
      )}
      <Card className="divide-y divide-line py-1">
        {REMINDERS.map((r) => (
          <div key={r.key} className="flex items-center gap-3">
            <div className="flex-1"><Toggle checked={!!prefs.notifications[r.key]} onChange={(v) => save({ notifications: { ...prefs.notifications, [r.key]: v } })} label={r.label} desc={`"${r.text}"`} /></div>
            <Input type="time" value={prefs.reminder_times[r.key] ?? r.time} onChange={(e) => save({ reminder_times: { ...prefs.reminder_times, [r.key]: e.target.value } })} className="h-10 w-28 px-3 text-sm" aria-label={`${r.label} time`} />
          </div>
        ))}
      </Card>
      <div className="mt-4 space-y-3">
        <Notice>Reminder text is always generic. Nothing about sexual health ever appears in a notification or on your lock screen.</Notice>
        {native ? (
          <Notice>Reminders are scheduled on your phone, so they arrive even when Vitality is closed.</Notice>
        ) : (
          <Notice>To keep costs at zero there&apos;s no push server, so reminders fire while Vitality is open or running in the background. If you need reminders when the app is fully closed, set an alarm on your phone.</Notice>
        )}
      </div>
    </div>
  );
}
