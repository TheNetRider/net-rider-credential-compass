import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AuthShell } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — The Net Rider" },
      { name: "description", content: "Set a new administrator password for The Net Rider." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Set a new password — The Net Rider" },
      { property: "og:description", content: "Set a new administrator password for The Net Rider." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The emailed link carries type=recovery and signs the person in for this one step.
  useEffect(() => {
    let cancelled = false;
    const fromLink = window.location.hash.includes("type=recovery");
    const check = async (attempt: number) => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) setState("ready");
      else if (fromLink && attempt < 5) window.setTimeout(() => void check(attempt + 1), 400);
      else setState("invalid");
    };
    void check(0);
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) return setError("The password needs at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");
    setError(null);
    setPending(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message || "The password could not be changed.");
        return;
      }
      toast.success("Password changed");
      await navigate({ to: "/admin", replace: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell title="Set a new password" description="Choose a new password for your administrator account.">
      {state === "checking" ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Checking your reset link…
        </p>
      ) : state === "invalid" ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm text-destructive">
            This reset link is not valid or has expired. Request a new one from the sign-in page.
          </p>
          <Button asChild variant="outline">
            <Link to="/admin/login">Back to sign-in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="reset-password">New password</Label>
            <Input
              id="reset-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reset-confirm">Confirm new password</Label>
            <Input
              id="reset-confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            Save new password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
