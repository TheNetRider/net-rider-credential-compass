import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Ban, Clock, FilePlus2, Files, ListChecks } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  certificateKeys,
  getCertificateStats,
  getRecentActivity,
} from "@/lib/certificate-queries";
import { formatDateTime } from "@/lib/certificates";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

const ACTION_LABELS: Record<string, string> = {
  created: "Added",
  updated: "Edited",
  activated: "Activated",
  revoked: "Revoked",
  set_pending: "Set to pending",
  deleted: "Deleted",
};

function monthLabel(value: string): string {
  const date = new Date(`${value}-01T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
}

function Dashboard() {
  const stats = useQuery({ queryKey: certificateKeys.stats, queryFn: getCertificateStats });
  const activity = useQuery({ queryKey: certificateKeys.activity, queryFn: getRecentActivity });

  const cards = [
    { label: "Total Certificates", value: stats.data?.total, icon: Files, tone: "text-primary bg-accent" },
    { label: "Active Certificates", value: stats.data?.active, icon: BadgeCheck, tone: "text-success bg-success-soft" },
    { label: "Revoked Certificates", value: stats.data?.revoked, icon: Ban, tone: "text-destructive bg-destructive-soft" },
    { label: "Pending Certificates", value: stats.data?.pending, icon: Clock, tone: "text-warning bg-warning-soft" },
  ];

  const maxCourse = Math.max(1, ...(stats.data?.byCourse.map((c) => c.count) ?? []));
  const maxMonth = Math.max(1, ...(stats.data?.byMonth.map((m) => m.count) ?? []));
  const total = stats.data?.total ?? 0;

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-navy">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            An overview of the official certificate records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link to="/admin/add">
              <FilePlus2 aria-hidden="true" />
              Add Certificate
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin/certificates">
              <ListChecks aria-hidden="true" />
              Manage
            </Link>
          </Button>
        </div>
      </div>

      {stats.isError ? (
        <div role="alert" className="rounded-xl border border-destructive/25 bg-destructive-soft p-5 text-sm text-destructive">
          The statistics could not be loaded.{" "}
          <button type="button" className="font-semibold underline" onClick={() => void stats.refetch()}>
            Try again
          </button>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${card.tone}`}>
                <card.icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            {stats.isPending ? (
              <Skeleton className="mt-3 h-9 w-16" />
            ) : (
              <p className="mt-2 font-display text-3xl font-extrabold text-navy">{card.value ?? "—"}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="text-lg font-bold text-navy">Certificates by course</h2>
          {stats.isPending ? (
            <Skeleton className="mt-5 h-40 w-full" />
          ) : stats.data && stats.data.byCourse.length > 0 ? (
            <ul className="mt-5 space-y-4">
              {stats.data.byCourse.map((course) => (
                <li key={course.course_name}>
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
                    <span className="truncate font-medium text-navy">{course.course_name}</span>
                    <span className="text-muted-foreground">{course.count}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-secondary">
                    <div
                      className="h-2 rounded-full bg-primary"
                      style={{ width: `${(course.count / maxCourse) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              No certificates yet. Courses appear here once certificates are added.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h2 className="text-lg font-bold text-navy">Issued in the last 6 months</h2>
          {stats.isPending ? (
            <Skeleton className="mt-5 h-40 w-full" />
          ) : (
            <>
              <div className="mt-5 flex h-36 items-end gap-3" aria-hidden="true">
                {(stats.data?.byMonth ?? []).map((month) => (
                  <div key={month.month} className="flex h-full flex-1 flex-col justify-end">
                    <div
                      className="rounded-t-md bg-cyan-strong"
                      style={{ height: `${Math.max(2, (month.count / maxMonth) * 100)}%` }}
                    />
                  </div>
                ))}
              </div>
              <ul className="mt-2 flex gap-3 text-center text-xs text-muted-foreground">
                {(stats.data?.byMonth ?? []).map((month) => (
                  <li key={month.month} className="flex-1">
                    <span className="block font-semibold text-navy">{month.count}</span>
                    {monthLabel(month.month)}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                By certificate issue date.{" "}
                {total > 0 && stats.data
                  ? `${Math.round((stats.data.active / total) * 100)}% of all certificates are active.`
                  : ""}
              </p>
            </>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-border bg-card p-6 shadow-card">
        <h2 className="text-lg font-bold text-navy">Recent activity</h2>
        {activity.isPending ? (
          <Skeleton className="mt-5 h-24 w-full" />
        ) : activity.isError ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            Recent activity could not be loaded.
          </p>
        ) : activity.data.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Nothing yet. Every change to a certificate is recorded here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {activity.data.map((entry) => (
              <li
                key={entry.id}
                className="grid gap-1 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4"
              >
                <p className="min-w-0 truncate text-navy">
                  <span className="font-semibold">{ACTION_LABELS[entry.action] ?? entry.action}</span>{" "}
                  <span className="font-mono">{entry.certificate_number}</span>
                  {entry.changed_by_email ? (
                    <span className="text-muted-foreground"> by {entry.changed_by_email}</span>
                  ) : null}
                </p>
                <time className="text-muted-foreground" dateTime={entry.created_at}>
                  {formatDateTime(entry.created_at)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
