"use client";

import type { UserPreferences } from "./types";

// Generic copy only. Never mention sexual health in a notification.
export const REMINDERS = [
  { key: "weigh_in", label: "Morning weigh-in", time: "07:00", text: "Time for your morning check-in." },
  { key: "water", label: "Water", time: "11:00", text: "Have a glass of water." },
  { key: "workout", label: "Workout", time: "17:30", text: "Your session is ready when you are." },
  { key: "meals", label: "Meal logging", time: "19:30", text: "Log today's meals." },
  { key: "bedtime", label: "Bedtime", time: "22:00", text: "Wind down for good sleep." },
  { key: "measurements", label: "Weekly measurements", time: "08:00", text: "Weekly measurement day." },
] as const;

const FIRED = "vitality:reminders-fired";

/** Checks once a minute while the app is open; fires each enabled reminder at most once per day. */
export function startReminderLoop(get: () => UserPreferences | null) {
  const check = async () => {
    const prefs = get();
    if (!prefs || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const day = now.toDateString();
    let fired: Record<string, string> = {};
    try {
      fired = JSON.parse(localStorage.getItem(FIRED) ?? "{}");
    } catch {}
    for (const r of REMINDERS) {
      if (!prefs.notifications[r.key]) continue;
      if (r.key === "measurements" && now.getDay() !== 1) continue; // Mondays
      const t = prefs.reminder_times[r.key] ?? r.time;
      if (hhmm < t || fired[r.key] === day) continue;
      const [h, m] = t.split(":").map(Number);
      if (now.getHours() * 60 + now.getMinutes() - (h * 60 + m) > 30) continue; // don't fire stale reminders
      fired[r.key] = day;
      localStorage.setItem(FIRED, JSON.stringify(fired));
      const reg = await navigator.serviceWorker?.getRegistration();
      const opts = { body: r.text, icon: "/icons/icon-192.png", tag: r.key, silent: false };
      if (reg) reg.showNotification("Vitality", opts);
      else new Notification("Vitality", opts);
    }
  };
  check();
  const id = setInterval(check, 60_000);
  return () => clearInterval(id);
}
