"use client";

import { Capacitor } from "@capacitor/core";
import type { UserPreferences } from "./types";
import { REMINDERS } from "./reminders";

/** True inside the iOS/Android app shell, false in a browser. */
export const isNative = () => typeof window !== "undefined" && Capacitor.isNativePlatform();

// ---------- Durable storage ----------
// The app keeps its rows in localStorage. Inside the app shell the OS may clear
// WebView storage under pressure, so every write is mirrored to native
// Preferences (UserDefaults / SharedPreferences) and restored on launch.
const PREFIX = "vitality:";

export async function restoreNativeStorage() {
  if (!isNative()) return;
  const { Preferences } = await import("@capacitor/preferences");
  const { keys } = await Preferences.keys();
  for (const k of keys) {
    if (!k.startsWith(PREFIX) || localStorage.getItem(k) !== null) continue;
    const { value } = await Preferences.get({ key: k });
    if (value !== null) localStorage.setItem(k, value);
  }
  mirrorLocalStorage(Preferences);
}

function mirrorLocalStorage(Preferences: typeof import("@capacitor/preferences").Preferences) {
  const proto = Storage.prototype;
  const set = proto.setItem;
  const remove = proto.removeItem;
  proto.setItem = function (key: string, value: string) {
    set.call(this, key, value);
    if (this === localStorage && key.startsWith(PREFIX)) void Preferences.set({ key, value });
  };
  proto.removeItem = function (key: string) {
    remove.call(this, key);
    if (this === localStorage && key.startsWith(PREFIX)) void Preferences.remove({ key });
  };
}

// ---------- Reminders ----------
// Native local notifications fire even when the app is closed. No server, no cost.
// Copy is always the generic text from REMINDERS: nothing sensitive on the lock screen.
export async function notificationPermission(): Promise<"granted" | "denied" | "default"> {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const { display } = await LocalNotifications.checkPermissions();
  return display === "granted" ? "granted" : display === "denied" ? "denied" : "default";
}

export async function requestNotificationPermission() {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const { display } = await LocalNotifications.requestPermissions();
  return display === "granted" ? "granted" : display === "denied" ? "denied" : "default";
}

export async function scheduleNativeReminders(prefs: UserPreferences) {
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  const ids = REMINDERS.map((_, i) => ({ id: i + 1 }));
  await LocalNotifications.cancel({ notifications: ids }).catch(() => {});
  if ((await notificationPermission()) !== "granted") return;
  const notifications = REMINDERS.flatMap((r, i) => {
    if (!prefs.notifications[r.key]) return [];
    const [hour, minute] = (prefs.reminder_times[r.key] ?? r.time).split(":").map(Number);
    return [{
      id: i + 1,
      title: "Vitality",
      body: r.text,
      schedule: { on: r.key === "measurements" ? { weekday: 2, hour, minute } : { hour, minute }, allowWhileIdle: true },
    }];
  });
  if (notifications.length) await LocalNotifications.schedule({ notifications });
}

// ---------- Haptics ----------
export async function tapFeedback() {
  if (!isNative()) return;
  const { Haptics, ImpactStyle } = await import("@capacitor/haptics");
  await Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

// ---------- Status bar ----------
export async function setupNativeChrome() {
  if (!isNative()) return;
  const { StatusBar, Style } = await import("@capacitor/status-bar");
  await StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  const { SplashScreen } = await import("@capacitor/splash-screen");
  await SplashScreen.hide().catch(() => {});
}
