import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/profile")({
  component: AdminProfile,
});

function AdminProfile() {
  const { userId, userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name, created_at")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw new Error("Your profile could not be loaded.");
      return data;
    },
  });

  useEffect(() => {
    setName(profile.data?.display_name ?? "");
  }, [profile.data?.display_name]);

  const saveName = useMutation({
    mutationFn: async (value: string) => {
      const { data, error } = await supabase
        .from("profiles")
        .update({ display_name: value || null })
        .eq("id", userId)
        .select("id");
      if (error || data.length === 0) throw new Error("Your name could not be saved.");
    },
    onSuccess: async () => {
      toast.success("Profile updated");
      await queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save."),
  });

  const changePassword = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.updateUser({
        password,
        current_password: currentPassword,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      toast.success("Password changed");
      setCurrentPassword("");
      setPassword("");
      setConfirm("");
    },
    onError: (error) =>
      setPasswordError(
        error instanceof Error && error.message
          ? error.message
          : "The password could not be changed.",
      ),
  });

  function onPasswordSubmit(event: FormEvent) {
    event.preventDefault();
    if (!currentPassword) return setPasswordError("Enter your current password.");
    if (password.length < 8) return setPasswordError("The new password needs at least 8 characters.");
    if (password !== confirm) return setPasswordError("The two new passwords do not match.");
    setPasswordError(null);
    changePassword.mutate();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Admin Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your administrator account details.</p>
      </div>

      <section className="rounded-xl border border-border bg-card p-6 shadow-card sm:p-8">
        <p className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Authorised administrator
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Email
            </dt>
            <dd className="mt-0.5 font-medium break-all text-navy">{userEmail}</dd>
          </div>
        </dl>
        <form
          className="mt-6 grid gap-3 sm:max-w-md"
          onSubmit={(event) => {
            event.preventDefault();
            saveName.mutate(name.trim());
          }}
        >
          <Label htmlFor="display-name">Display name</Label>
          <Input
            id="display-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={80}
            disabled={profile.isPending}
            autoComplete="name"
          />
          <Button type="submit" className="justify-self-start" disabled={saveName.isPending}>
            {saveName.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            Save name
          </Button>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-card p-6 shadow-card sm:p-8">
        <h2 className="text-lg font-bold text-navy">Change password</h2>
        <form className="mt-5 grid gap-4 sm:max-w-md" onSubmit={onPasswordSubmit} noValidate>
          <div className="space-y-2">
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          {passwordError ? (
            <p role="alert" className="text-sm text-destructive">
              {passwordError}
            </p>
          ) : null}
          <Button type="submit" className="justify-self-start" disabled={changePassword.isPending}>
            {changePassword.isPending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            Change password
          </Button>
        </form>
      </section>
    </div>
  );
}
