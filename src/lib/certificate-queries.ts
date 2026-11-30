// Browser-side reads and writes for the admin area. Every call runs as the signed-in
// user, so the database's own rules decide what is allowed.
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

import type { CertificateFormValues, CertificateStatus } from "./certificates";

export type Certificate = Tables<"certificates">;
export type AuditEntry = Tables<"certificate_audit_log">;

export interface VerifiedCertificate {
  student_name: string;
  certificate_number: string;
  course_name: string;
  grade: string;
  marks: number;
  total_marks: number;
  issue_date: string;
}

export async function verifyCertificate(number: string): Promise<VerifiedCertificate | null> {
  const { data, error } = await supabase.rpc("verify_certificate", {
    p_certificate_number: number,
  });
  if (error) throw new Error("Verification is unavailable right now.");
  const row = data?.[0];
  if (!row) return null;
  return {
    student_name: row.student_name,
    certificate_number: row.certificate_number,
    course_name: row.course_name,
    grade: row.grade,
    marks: Number(row.marks),
    total_marks: Number(row.total_marks),
    issue_date: row.issue_date,
  };
}

export interface CertificateFilters {
  q: string;
  status: CertificateStatus | "all";
  course: string;
  from: string;
  to: string;
}

export const PAGE_SIZE = 20;

function filteredQuery(filters: CertificateFilters) {
  let query = supabase.from("certificates").select("*", { count: "exact" });
  if (filters.status !== "all") query = query.eq("status", filters.status);
  if (filters.course) query = query.eq("course_name", filters.course);
  if (filters.from) query = query.gte("issue_date", filters.from);
  if (filters.to) query = query.lte("issue_date", filters.to);
  const term = filters.q.replace(/[%"\\]/g, " ").trim();
  if (term) {
    const pattern = `"%${term}%"`;
    query = query.or(
      `student_name.ilike.${pattern},certificate_number.ilike.${pattern},course_name.ilike.${pattern}`,
    );
  }
  return query.order("created_at", { ascending: false }).order("id", { ascending: true });
}

function friendlyError(error: { code?: string; message: string }): Error {
  switch (error.code) {
    case "23505":
      return new Error("A certificate with this number already exists. Use a different number.");
    case "23514":
      return new Error(
        "Some details are not valid. Check the certificate number, the marks and the other fields.",
      );
    case "42501":
      return new Error("Your account is not authorised to manage certificates.");
    default:
      return new Error("Something went wrong while saving. Please try again.");
  }
}

export async function listCertificates(filters: CertificateFilters, page: number) {
  const from = (page - 1) * PAGE_SIZE;
  const { data, error, count } = await filteredQuery(filters).range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error("The certificates could not be loaded.");
  return { rows: data ?? [], total: count ?? 0 };
}

export async function listAllCertificates(filters: CertificateFilters): Promise<Certificate[]> {
  const all: Certificate[] = [];
  const chunk = 1000;
  for (let from = 0; ; from += chunk) {
    const { data, error } = await filteredQuery(filters).range(from, from + chunk - 1);
    if (error) throw new Error("The certificates could not be exported.");
    all.push(...(data ?? []));
    if (!data || data.length < chunk) break;
  }
  return all;
}

export async function createCertificate(values: CertificateFormValues): Promise<Certificate> {
  const { data, error } = await supabase.from("certificates").insert(values).select().single();
  if (error) throw friendlyError(error);
  return data;
}

export async function updateCertificate(
  id: string,
  values: CertificateFormValues,
): Promise<Certificate> {
  const { data, error } = await supabase.from("certificates").update(values).eq("id", id).select();
  if (error) throw friendlyError(error);
  const row = data[0];
  if (!row) throw new Error("This certificate could not be updated. It may have been removed.");
  return row;
}

export async function setCertificateStatus(id: string, status: CertificateStatus): Promise<void> {
  const { data, error } = await supabase
    .from("certificates")
    .update({ status })
    .eq("id", id)
    .select("id");
  if (error) throw friendlyError(error);
  if (data.length === 0) throw new Error("This certificate could not be updated.");
}

export async function deleteCertificate(id: string): Promise<void> {
  const { data, error } = await supabase.from("certificates").delete().eq("id", id).select("id");
  if (error) throw friendlyError(error);
  if (data.length === 0) throw new Error("This certificate could not be deleted.");
}

export async function nextCertificateNumber(): Promise<string> {
  const { data, error } = await supabase.rpc("next_certificate_number");
  if (error || !data) throw new Error("A certificate number could not be generated.");
  return data;
}

export interface CertificateStats {
  total: number;
  active: number;
  revoked: number;
  pending: number;
  byCourse: { course_name: string; count: number }[];
  byMonth: { month: string; count: number }[];
  courses: string[];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}
function asNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export async function getCertificateStats(): Promise<CertificateStats> {
  const { data, error } = await supabase.rpc("certificate_stats");
  if (error) throw new Error("The statistics could not be loaded.");
  const raw = asRecord(data);
  return {
    total: asNumber(raw["total"]),
    active: asNumber(raw["active"]),
    revoked: asNumber(raw["revoked"]),
    pending: asNumber(raw["pending"]),
    byCourse: asArray(raw["by_course"]).map((item) => {
      const r = asRecord(item);
      return { course_name: String(r["course_name"] ?? ""), count: asNumber(r["count"]) };
    }),
    byMonth: asArray(raw["by_month"]).map((item) => {
      const r = asRecord(item);
      return { month: String(r["month"] ?? ""), count: asNumber(r["count"]) };
    }),
    courses: asArray(raw["courses"]).map((c) => String(c)),
  };
}

export async function getCertificateHistory(certificateId: string): Promise<AuditEntry[]> {
  const { data, error } = await supabase
    .from("certificate_audit_log")
    .select("*")
    .eq("certificate_id", certificateId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("The change history could not be loaded.");
  return data ?? [];
}

export async function getRecentActivity(): Promise<AuditEntry[]> {
  const { data, error } = await supabase
    .from("certificate_audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(8);
  if (error) throw new Error("Recent activity could not be loaded.");
  return data ?? [];
}

export const certificateKeys = {
  all: ["certificates"] as const,
  list: (filters: CertificateFilters, page: number) =>
    ["certificates", "list", filters, page] as const,
  stats: ["certificates", "stats"] as const,
  activity: ["certificates", "activity"] as const,
  history: (id: string) => ["certificates", "history", id] as const,
};
