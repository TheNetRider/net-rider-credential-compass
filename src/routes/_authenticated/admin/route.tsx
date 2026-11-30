import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  Ban,
  Clock,
  FilePlus2,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  ShieldX,
  UserCog,
} from "lucide-react";
import { useState } from "react";

import { Brand } from "@/components/site/Brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import { isCurrentUserAdmin } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [{ title: "Administration — The Net Rider" }, { name: "robots", content: "noindex" }],
  }),
  beforeLoad: async ({ context }) => ({ isAdmin: await isCurrentUserAdmin(context.userId) }),
  component: AdminLayout,
});

function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/admin/login", replace: true });
  };
}

const linkClass =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-muted transition-colors hover:bg-navy-foreground/10 hover:text-navy-foreground";
const activeClass = "bg-navy-foreground/10 text-navy-foreground";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const signOut = useSignOut();
  const path = location.pathname.replace(/\/$/, "");
  const status = (location.search as Record<string, unknown>)["status"];
  const onList = path === "/admin/certificates";
  const click = onNavigate ? { onClick: onNavigate } : {};

  return (
    <nav aria-label="Administration" className="flex h-full flex-col gap-1 p-4">
      <div className="px-1 pb-5">
        <Brand tone="dark" />
      </div>
      <Link to="/admin" {...click} className={cn(linkClass, path === "/admin" && activeClass)}>
        <LayoutDashboard className="size-4" aria-hidden="true" />
        Dashboard
      </Link>
      <Link
        to="/admin/add"
        {...click}
        className={cn(linkClass, path === "/admin/add" && activeClass)}
      >
        <FilePlus2 className="size-4" aria-hidden="true" />
        Add Certificate
      </Link>
      <Link
        to="/admin/certificates"
        {...click}
        className={cn(linkClass, onList && status === undefined && activeClass)}
      >
        <ListChecks className="size-4" aria-hidden="true" />
        Manage Certificates
      </Link>
      <Link
        to="/admin/certificates"
        search={{ status: "active" }}
        {...click}
        className={cn(linkClass, onList && status === "active" && activeClass)}
      >
        <BadgeCheck className="size-4" aria-hidden="true" />
        Active Certificates
      </Link>
      <Link
        to="/admin/certificates"
        search={{ status: "revoked" }}
        {...click}
        className={cn(linkClass, onList && status === "revoked" && activeClass)}
      >
        <Ban className="size-4" aria-hidden="true" />
        Revoked Certificates
      </Link>
      <Link
        to="/admin/certificates"
        search={{ status: "pending" }}
        {...click}
        className={cn(linkClass, onList && status === "pending" && activeClass)}
      >
        <Clock className="size-4" aria-hidden="true" />
        Pending Certificates
      </Link>
      <Link
        to="/admin/profile"
        {...click}
        className={cn(linkClass, path === "/admin/profile" && activeClass)}
      >
        <UserCog className="size-4" aria-hidden="true" />
        Admin Profile
      </Link>
      <button type="button" onClick={() => void signOut()} className={cn(linkClass, "mt-auto")}>
        <LogOut className="size-4" aria-hidden="true" />
        Logout
      </button>
    </nav>
  );
}

function AdminLayout() {
  const { isAdmin, userEmail } = Route.useRouteContext();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary px-4">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <ShieldX className="mx-auto size-10 text-destructive" aria-hidden="true" />
          <h1 className="mt-4 text-xl font-bold text-navy">Access not authorised</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {userEmail ? `${userEmail} is` : "This account is"} not an authorised administrator, so
            certificate records cannot be opened.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button type="button" onClick={() => void signOut()}>
              <LogOut aria-hidden="true" />
              Sign out
            </Button>
            <Button asChild variant="outline">
              <Link to="/">Back to website</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen bg-navy-deep lg:block">
        <SidebarNav />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 border-0 bg-navy-deep p-0">
                <SheetTitle className="sr-only">Administration menu</SheetTitle>
                <SidebarNav onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <p className="truncate text-sm font-semibold text-navy">Certificate administration</p>
          </div>
          <p className="hidden truncate text-sm text-muted-foreground sm:block">{userEmail}</p>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
