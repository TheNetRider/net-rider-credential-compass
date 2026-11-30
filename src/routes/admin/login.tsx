import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, LockKeyhole } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";

import { AuthShell } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { isCurrentUserAdmin } from "@/lib/auth";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Administrator sign-in — The Net Rider" },
      { name: "description", content: "Sign-in for authorised The Net Rider administrators." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Administrator sign-in — The Net Rider" },
      { property: "og:description", content: "Sign-in for authorised The Net Rider administrators." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLogin,
});

const emailSchema = z.string().trim().email().max(255);

function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Someone already signed in as an administrator goes straight to the dashboard.
  useEffect(() => {
    let cancelled = false;
    void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user || cancelled) return;
      if ((await isCurrentUserAdmin(data.user.id)) && !cancelled) {
        void navigate({ to: "/admin", replace: true });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setError("Enter a valid email address.");
    if (!password) return setError("Enter your password.");
    setPending(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: parsed.data,
        password,
      });
      if (signInError || !data.user) {
        setError("The email or password is not correct.");
        return;
      }
      if (!(await isCurrentUserAdmin(data.user.id))) {
        await supabase.auth.signOut();
        setError("This account is not authorised to manage certificates.");
        return;
      }
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("Sign-in is unavailable right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function sendReset(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setError("Enter a valid email address.");
    setPending(true);
    try {
      await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      // Same message whether or not the account exists.
      setNotice("If this email belongs to an administrator, a reset link is on its way.");
    } catch {
      setError("The reset email could not be sent. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title={mode === "signin" ? "Administrator sign-in" : "Reset your password"}
      description={
        mode === "signin"
          ? "Only authorised administrators can manage certificate records."
          : "Enter your administrator email and we will send you a reset link."
      }
    >
      <form onSubmit={mode === "signin" ? signIn : sendReset} noValidate className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="admin-email">Email</Label>
          <Input
            id="admin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            maxLength={255}
          />
        </div>
        {mode === "signin" ? (
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
        ) : null}
        {error ? (
          <p role="alert" className="rounded-md bg-destructive-soft px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="rounded-md bg-success-soft px-3 py-2 text-sm text-success">
            {notice}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <LockKeyhole aria-hidden="true" />
          )}
          {mode === "signin" ? "Sign in" : "Send reset link"}
        </Button>
        <button
          type="button"
          className="justify-self-start text-sm font-medium text-primary hover:underline"
          onClick={() => {
            setMode(mode === "signin" ? "forgot" : "signin");
            setError(null);
            setNotice(null);
          }}
        >
          {mode === "signin" ? "Forgot password?" : "Back to sign-in"}
        </button>
      </form>
    </AuthShell>
  );
}
