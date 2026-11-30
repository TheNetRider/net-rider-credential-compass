import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Ban,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilePlus2,
  Loader2,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { CertificateForm } from "@/components/admin/CertificateForm";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PAGE_SIZE,
  certificateKeys,
  deleteCertificate,
  getCertificateHistory,
  getCertificateStats,
  listAllCertificates,
  listCertificates,
  setCertificateStatus,
  updateCertificate,
  type Certificate,
  type CertificateFilters,
} from "@/lib/certificate-queries";
import {
  CERTIFICATE_STATUSES,
  STATUS_LABELS,
  certificatesToCsv,
  formatDateTime,
  formatIssueDate,
  formatMarks,
  isCertificateStatus,
  type CertificateFormInput,
  type CertificateFormValues,
  type CertificateStatus,
} from "@/lib/certificates";

interface ListSearch {
  status?: CertificateStatus;
  q?: string;
  course?: string;
  from?: string;
  to?: string;
  page?: number;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const Route = createFileRoute("/_authenticated/admin/certificates")({
  validateSearch: (search: Record<string, unknown>): ListSearch => {
    const out: ListSearch = {};
    const status = search["status"];
    if (isCertificateStatus(status)) out.status = status;
    const q = search["q"];
    if ((typeof q === "string" || typeof q === "number") && String(q).trim()) {
      out.q = String(q).slice(0, 100);
    }
    const course = search["course"];
    if (typeof course === "string" && course) out.course = course.slice(0, 160);
    const from = search["from"];
    if (typeof from === "string" && DATE_PATTERN.test(from)) out.from = from;
    const to = search["to"];
    if (typeof to === "string" && DATE_PATTERN.test(to)) out.to = to;
    const page = Number(search["page"]);
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  component: ManageCertificates,
});

const ACTION_LABELS: Record<string, string> = {
  created: "Added",
  updated: "Edited",
  activated: "Activated",
  revoked: "Revoked",
  set_pending: "Set to pending",
  deleted: "Deleted",
};

const FIELD_LABELS: Record<string, string> = {
  student_name: "Student name",
  certificate_number: "Certificate number",
  course_name: "Course",
  grade: "Grade",
  marks: "Obtained marks",
  total_marks: "Total marks",
  issue_date: "Issue date",
  status: "Status",
};

function toFormInput(c: Certificate): CertificateFormInput {
  return {
    student_name: c.student_name,
    certificate_number: c.certificate_number,
    course_name: c.course_name,
    grade: c.grade,
    marks: formatMarks(Number(c.marks)),
    total_marks: formatMarks(Number(c.total_marks)),
    issue_date: c.issue_date,
    status: c.status,
  };
}

function describeChanges(action: string, changes: unknown): string | null {
  if (action !== "updated" || changes === null || typeof changes !== "object") return null;
  const parts: string[] = [];
  for (const [key, value] of Object.entries(changes as Record<string, unknown>)) {
    if (value === null || typeof value !== "object") continue;
    const change = value as Record<string, unknown>;
    parts.push(`${FIELD_LABELS[key] ?? key}: ${String(change["from"])} → ${String(change["to"])}`);
  }
  return parts.length > 0 ? parts.join("; ") : null;
}

type Pending =
  | { kind: "view"; certificate: Certificate }
  | { kind: "edit"; certificate: Certificate }
  | { kind: "revoke"; certificate: Certificate }
  | { kind: "delete"; certificate: Certificate }
  | null;

function ManageCertificates() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const [term, setTerm] = useState(search.q ?? "");
  const [dialog, setDialog] = useState<Pending>(null);
  const [exporting, setExporting] = useState(false);

  const filters: CertificateFilters = useMemo(
    () => ({
      q: search.q ?? "",
      status: search.status ?? "all",
      course: search.course ?? "",
      from: search.from ?? "",
      to: search.to ?? "",
    }),
    [search.q, search.status, search.course, search.from, search.to],
  );
  const page = search.page ?? 1;

  useEffect(() => {
    setTerm(search.q ?? "");
  }, [search.q]);

  // Typing updates the address bar after a short pause, which re-runs the search.
  useEffect(() => {
    const next = term.trim();
    if (next === (search.q ?? "")) return;
    const handle = window.setTimeout(() => {
      void navigate({
        to: ".",
        replace: true,
        search: (prev) => {
          const { q: _q, page: _page, ...rest } = prev;
          return next ? { ...rest, q: next } : rest;
        },
      });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [term, search.q, navigate]);

  const list = useQuery({
    queryKey: certificateKeys.list(filters, page),
    queryFn: () => listCertificates(filters, page),
    placeholderData: keepPreviousData,
  });
  const stats = useQuery({ queryKey: certificateKeys.stats, queryFn: getCertificateStats });

  function setFilter(patch: {
    status?: CertificateStatus | undefined;
    course?: string | undefined;
    from?: string | undefined;
    to?: string | undefined;
  }) {
    void navigate({
      to: ".",
      search: (prev) => {
        const { page: _page, ...rest } = prev;
        const next: ListSearch = { ...rest };
        for (const key of ["status", "course", "from", "to"] as const) {
          if (!(key in patch)) continue;
          delete next[key];
        }
        if (patch.status) next.status = patch.status;
        if (patch.course) next.course = patch.course;
        if (patch.from) next.from = patch.from;
        if (patch.to) next.to = patch.to;
        return next;
      },
    });
  }

  function goToPage(next: number) {
    void navigate({
      to: ".",
      search: (prev) => {
        const { page: _page, ...rest } = prev;
        return next > 1 ? { ...rest, page: next } : rest;
      },
    });
  }

  const refresh = () => queryClient.invalidateQueries({ queryKey: certificateKeys.all });
  const fail = (error: unknown) =>
    toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: CertificateStatus; number: string }) =>
      setCertificateStatus(id, status),
    onSuccess: async (_data, vars) => {
      toast.success(
        vars.status === "active"
          ? `Certificate ${vars.number} activated`
          : `Certificate ${vars.number} revoked`,
      );
      setDialog(null);
      await refresh();
    },
    onError: fail,
  });

  const editMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: CertificateFormValues }) =>
      updateCertificate(id, values),
    onSuccess: async (certificate) => {
      toast.success(`Certificate ${certificate.certificate_number} updated`);
      setDialog(null);
      await refresh();
    },
    onError: fail,
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: string; number: string }) => deleteCertificate(id),
    onSuccess: async (_data, vars) => {
      toast.success(`Certificate ${vars.number} deleted`);
      setDialog(null);
      await refresh();
    },
    onError: fail,
  });

  async function exportCsv() {
    setExporting(true);
    try {
      const rows = await listAllCertificates(filters);
      if (rows.length === 0) {
        toast.info("There are no certificates to export for these filters.");
        return;
      }
      const csv = certificatesToCsv(
        rows.map((r) => ({ ...r, marks: Number(r.marks), total_marks: Number(r.total_marks) })),
      );
      const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `tnr-certificates-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${rows.length} certificate${rows.length === 1 ? "" : "s"}`);
    } catch (error) {
      fail(error);
    } finally {
      setExporting(false);
    }
  }

  const rows = list.data?.rows ?? [];
  const total = list.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(
    search.q || search.status || search.course || search.from || search.to,
  );
  const courses = stats.data?.courses ?? [];
  const title = search.status ? `${STATUS_LABELS[search.status]} Certificates` : "Manage Certificates";

  const editInitial = useMemo(
    () => (dialog?.kind === "edit" ? toFormInput(dialog.certificate) : null),
    [dialog],
  );

  function actions(certificate: Certificate) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Actions for ${certificate.certificate_number}`}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setDialog({ kind: "view", certificate })}>
            <Eye aria-hidden="true" />
            View
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setDialog({ kind: "edit", certificate })}>
            <Pencil aria-hidden="true" />
            Edit
          </DropdownMenuItem>
          {certificate.status !== "active" ? (
            <DropdownMenuItem
              onSelect={() =>
                statusMutation.mutate({
                  id: certificate.id,
                  status: "active",
                  number: certificate.certificate_number,
                })
              }
            >
              <BadgeCheck aria-hidden="true" />
              Activate
            </DropdownMenuItem>
          ) : null}
          {certificate.status !== "revoked" ? (
            <DropdownMenuItem onSelect={() => setDialog({ kind: "revoke", certificate })}>
              <Ban aria-hidden="true" />
              Revoke
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={() => setDialog({ kind: "delete", certificate })}
          >
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-navy">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {list.isPending ? "Loading…" : `${total} certificate${total === 1 ? "" : "s"} found`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void exportCsv()} disabled={exporting}>
            {exporting ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
            Export CSV
          </Button>
          <Button asChild>
            <Link to="/admin/add">
              <FilePlus2 aria-hidden="true" />
              Add Certificate
            </Link>
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
          <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
            <Label htmlFor="cert-search">Search</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="cert-search"
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Student, certificate number or course"
                maxLength={100}
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-status">Status</Label>
            <Select
              value={search.status ?? "all"}
              onValueChange={(v) =>
                setFilter(isCertificateStatus(v) ? { status: v } : { status: undefined })
              }
            >
              <SelectTrigger id="cert-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {CERTIFICATE_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-course">Course</Label>
            <Select
              value={search.course ?? "all"}
              onValueChange={(v) => setFilter(v === "all" ? { course: undefined } : { course: v })}
            >
              <SelectTrigger id="cert-course">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All courses</SelectItem>
                {search.course && !courses.includes(search.course) ? (
                  <SelectItem value={search.course}>{search.course}</SelectItem>
                ) : null}
                {courses.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-from">Issued from</Label>
            <Input
              id="cert-from"
              type="date"
              value={search.from ?? ""}
              onChange={(e) => setFilter({ from: e.target.value || undefined })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-to">Issued to</Label>
            <Input
              id="cert-to"
              type="date"
              value={search.to ?? ""}
              onChange={(e) => setFilter({ to: e.target.value || undefined })}
            />
          </div>
        </div>
        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => {
              setTerm("");
              void navigate({ to: ".", search: {} });
            }}
          >
            <X aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </div>

      {list.isError ? (
        <div role="alert" className="rounded-xl border border-destructive/25 bg-destructive-soft p-6 text-sm text-destructive">
          The certificates could not be loaded.{" "}
          <button type="button" className="font-semibold underline" onClick={() => void list.refetch()}>
            Try again
          </button>
        </div>
      ) : list.isPending ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-card">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <h2 className="text-lg font-bold text-navy">
            {hasFilters ? "No certificates match these filters" : "No certificates yet"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {hasFilters
              ? "Try a different search or clear the filters."
              : "Add the first certificate to start building the official record."}
          </p>
          {!hasFilters ? (
            <Button asChild className="mt-5">
              <Link to="/admin/add">
                <FilePlus2 aria-hidden="true" />
                Add Certificate
              </Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card shadow-card md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Certificate Number</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Issue Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-mono text-xs font-semibold whitespace-nowrap text-navy">
                      {c.certificate_number}
                    </TableCell>
                    <TableCell className="font-medium text-navy">{c.student_name}</TableCell>
                    <TableCell>{c.course_name}</TableCell>
                    <TableCell>{c.grade}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatMarks(Number(c.marks))} / {formatMarks(Number(c.total_marks))}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatIssueDate(c.issue_date)}</TableCell>
                    <TableCell>
                      <StatusBadge status={c.status} />
                    </TableCell>
                    <TableCell className="text-right">{actions(c)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="space-y-3 md:hidden">
            {rows.map((c) => (
              <li key={c.id} className="rounded-xl border border-border bg-card p-4 shadow-card">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold text-navy">
                      {c.certificate_number}
                    </p>
                    <p className="mt-1 truncate font-semibold text-navy">{c.student_name}</p>
                    <p className="truncate text-sm text-muted-foreground">{c.course_name}</p>
                  </div>
                  {actions(c)}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                  <StatusBadge status={c.status} />
                  <span>Grade {c.grade}</span>
                  <span>
                    {formatMarks(Number(c.marks))} / {formatMarks(Number(c.total_marks))}
                  </span>
                  <span>{formatIssueDate(c.issue_date)}</span>
                </div>
              </li>
            ))}
          </ul>

          {pageCount > 1 ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Page {page} of {pageCount}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                >
                  <ChevronLeft aria-hidden="true" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= pageCount}
                  onClick={() => goToPage(page + 1)}
                >
                  Next
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <Dialog
        open={dialog?.kind === "view"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {dialog?.kind === "view" ? <ViewCertificate certificate={dialog.certificate} /> : null}
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog?.kind === "edit"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit certificate</DialogTitle>
            <DialogDescription>
              Changes appear in public verification straight away.
            </DialogDescription>
          </DialogHeader>
          {dialog?.kind === "edit" && editInitial ? (
            <CertificateForm
              initial={editInitial}
              submitLabel="Save Changes"
              pending={editMutation.isPending}
              onSubmit={(values) => editMutation.mutate({ id: dialog.certificate.id, values })}
              secondaryAction={
                <Button type="button" variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
              }
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={dialog?.kind === "revoke" || dialog?.kind === "delete"}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {dialog?.kind === "delete" ? "Delete this certificate?" : "Revoke this certificate?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {dialog?.kind === "delete"
                ? `Certificate ${dialog.certificate.certificate_number} for ${dialog.certificate.student_name} will be permanently removed and can no longer be verified. This cannot be undone.`
                : dialog?.kind === "revoke"
                  ? `Certificate ${dialog.certificate.certificate_number} for ${dialog.certificate.student_name} will no longer be verified by the public. You can activate it again later.`
                  : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={statusMutation.isPending || deleteMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (dialog?.kind === "delete") {
                  deleteMutation.mutate({
                    id: dialog.certificate.id,
                    number: dialog.certificate.certificate_number,
                  });
                } else if (dialog?.kind === "revoke") {
                  statusMutation.mutate({
                    id: dialog.certificate.id,
                    status: "revoked",
                    number: dialog.certificate.certificate_number,
                  });
                }
              }}
            >
              {dialog?.kind === "delete" ? "Delete certificate" : "Revoke certificate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ViewCertificate({ certificate }: { certificate: Certificate }) {
  const history = useQuery({
    queryKey: certificateKeys.history(certificate.id),
    queryFn: () => getCertificateHistory(certificate.id),
  });

  const details = [
    { label: "Student Full Name", value: certificate.student_name },
    { label: "Course Name", value: certificate.course_name },
    { label: "Grade", value: certificate.grade },
    {
      label: "Marks",
      value: `${formatMarks(Number(certificate.marks))} / ${formatMarks(Number(certificate.total_marks))}`,
    },
    { label: "Issue Date", value: formatIssueDate(certificate.issue_date) },
    { label: "Last Updated", value: formatDateTime(certificate.updated_at) },
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-mono">{certificate.certificate_number}</DialogTitle>
        <DialogDescription asChild>
          <div>
            <StatusBadge status={certificate.status} />
          </div>
        </DialogDescription>
      </DialogHeader>
      <dl className="grid gap-4 sm:grid-cols-2">
        {details.map((item) => (
          <div key={item.label}>
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {item.label}
            </dt>
            <dd className="mt-0.5 font-medium break-words text-navy">{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-border pt-4">
        <h3 className="text-sm font-bold text-navy">Change history</h3>
        {history.isPending ? (
          <Skeleton className="mt-3 h-16 w-full" />
        ) : history.isError ? (
          <p role="alert" className="mt-2 text-sm text-destructive">
            The change history could not be loaded.
          </p>
        ) : history.data.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No changes recorded.</p>
        ) : (
          <ul className="mt-3 space-y-3 text-sm">
            {history.data.map((entry) => {
              const changes = describeChanges(entry.action, entry.changes);
              return (
                <li key={entry.id} className="border-l-2 border-border pl-3">
                  <p className="text-navy">
                    <span className="font-semibold">
                      {ACTION_LABELS[entry.action] ?? entry.action}
                    </span>
                    {entry.changed_by_email ? ` by ${entry.changed_by_email}` : ""}
                  </p>
                  {changes ? <p className="text-muted-foreground">{changes}</p> : null}
                  <p className="text-xs text-muted-foreground">{formatDateTime(entry.created_at)}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
