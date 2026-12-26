"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { supabase, supabaseConfigured } from "@/lib/store/supabase";
import { resetCache } from "@/lib/store";
import { useProfile } from "@/lib/hooks";
import { Button, Field, Input, Notice } from "./ui/primitives";
import { Logo } from "./logo";

interface AuthState {
  mode: "device" | "cloud";
  email: string | null;
  signOut: () => Promise<void>;
}
const Ctx = createContext<AuthState>({ mode: "device", email: null, signOut: async () => {} });
export const useAuth = () => useContext(Ctx);

// Public pages (privacy policy, terms) must open without an account or onboarding,
// because app store reviewers and visitors read them from a link.
const PUBLIC_PATHS = ["/privacy-policy", "/terms"];

export function AuthGate({ children }: { children: ReactNode }) {
  const isPublic = PUBLIC_PATHS.includes((usePathname() ?? "").replace(/\/$/, ""));
  const [ready, setReady] = useState(!supabaseConfigured);
  const [email, setEmail] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(!supabaseConfigured);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      setEmail(data.session?.user.email ?? null);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session);
      setEmail(session?.user.email ?? null);
      resetCache();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    if (supabaseConfigured) await supabase().auth.signOut();
    resetCache();
  };

  if (isPublic) return <>{children}</>;
  if (!ready) return <Splash />;
  if (!signedIn) return <AuthScreen />;
  return (
    <Ctx.Provider value={{ mode: supabaseConfigured ? "cloud" : "device", email, signOut }}>
      <OnboardingRedirect>{children}</OnboardingRedirect>
    </Ctx.Provider>
  );
}

function OnboardingRedirect({ children }: { children: ReactNode }) {
  const { profile, loading } = useProfile();
  const path = usePathname();
  const router = useRouter();
  const needs = !loading && (!profile || !profile.onboarded);
  useEffect(() => {
    if (needs && path !== "/onboarding") router.replace("/onboarding");
  }, [needs, path, router]);
  if (loading) return <Splash />;
  if (needs && path !== "/onboarding") return <Splash />;
  return <>{children}</>;
}

export function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="animate-pulse">
        <Logo size={44} />
      </div>
    </div>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "danger" | "success"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ tone: "danger", text: "Enter a valid email address." });
    if (mode !== "reset" && password.length < 8) return setMsg({ tone: "danger", text: "Your password needs at least 8 characters." });
    setBusy(true);
    const sb = supabase();
    try {
      if (mode === "in") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "up") {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        if (!data.session) setMsg({ tone: "success", text: "Check your inbox to confirm your email, then sign in." });
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/profile" });
        if (error) throw error;
        setMsg({ tone: "success", text: "If that email has an account, a reset link is on its way." });
      }
    } catch (err) {
      setMsg({ tone: "danger", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(57,117,255,0.18),transparent)]" />
      <div className="relative w-full max-w-sm">
        <Logo size={40} />
        <h1 className="mt-8 text-[34px] font-semibold leading-tight tracking-tight">
          {mode === "up" ? "Create your account" : mode === "reset" ? "Reset password" : "Welcome back"}
        </h1>
        <p className="mt-2 text-ink-2">Your progress is private and only visible to you.</p>
        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <Field label="Email">
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
          {mode !== "reset" && (
            <Field label="Password" hint={mode === "up" ? "At least 8 characters." : undefined}>
              <Input type="password" autoComplete={mode === "up" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
          )}
          {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
          <Button type="submit" size="lg" className="w-full" disabled={busy} icon={mode === "reset" ? Mail : Lock}>
            {busy ? "Please wait…" : mode === "up" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}
          </Button>
        </form>
        <div className="mt-6 flex justify-between text-sm">
          <button className="text-ink-2 hover:text-ink" onClick={() => setMode(mode === "up" ? "in" : "up")}>
            {mode === "up" ? "I have an account" : "Create an account"}
          </button>
          {mode !== "reset" && (
            <button className="text-ink-3 hover:text-ink" onClick={() => setMode("reset")}>
              Forgot password?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
