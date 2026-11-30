import { z } from "zod";

export const CERTIFICATE_STATUSES = ["active", "revoked", "pending"] as const;
export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

export const STATUS_LABELS: Record<CertificateStatus, string> = {
  active: "Active",
  revoked: "Revoked",
  pending: "Pending",
};

export function isCertificateStatus(value: unknown): value is CertificateStatus {
  return typeof value === "string" && (CERTIFICATE_STATUSES as readonly string[]).includes(value);
}

// Same rule the database applies: remove every space and use capital letters.
export function normalizeCertificateNumber(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export const CERTIFICATE_NUMBER_PATTERN = /^[A-Z0-9][A-Z0-9-]{2,39}$/;

export function formatCertificateNumber(year: number, sequence: number): string {
  return `TNR-${year}-${String(sequence).padStart(4, "0")}`;
}

const marksField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label}`)
    .transform((v) => Number(v))
    .pipe(
      z
        .number({ error: `The ${label} must be a number` })
        .min(0, `The ${label} cannot be negative`)
        .max(999999, `The ${label} is too large`),
    );

export const certificateFormSchema = z
  .object({
    student_name: z
      .string()
      .trim()
      .min(2, "Enter the student's full name")
      .max(120, "Name must be 120 characters or fewer"),
    certificate_number: z
      .string()
      .transform(normalizeCertificateNumber)
      .pipe(
        z
          .string()
          .regex(
            CERTIFICATE_NUMBER_PATTERN,
            "Use 3–40 letters, numbers and dashes, e.g. TNR-2026-0001",
          ),
      ),
    course_name: z
      .string()
      .trim()
      .min(2, "Enter the course name")
      .max(160, "Course name must be 160 characters or fewer"),
    grade: z
      .string()
      .trim()
      .min(1, "Enter the grade")
      .max(20, "Grade must be 20 characters or fewer"),
    marks: marksField("obtained marks"),
    total_marks: marksField("total marks"),
    issue_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the issue date")
      .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)), "Choose a valid issue date"),
    status: z.enum(CERTIFICATE_STATUSES, { error: "Choose a status" }),
  })
  .superRefine((value, ctx) => {
    if (value.total_marks <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["total_marks"],
        message: "Total marks must be more than zero",
      });
    } else if (value.marks > value.total_marks) {
      ctx.addIssue({
        code: "custom",
        path: ["marks"],
        message: "Obtained marks cannot be more than total marks",
      });
    }
  });

export type CertificateFormInput = z.input<typeof certificateFormSchema>;
export type CertificateFormValues = z.output<typeof certificateFormSchema>;
export type CertificateFormErrors = Partial<Record<keyof CertificateFormInput, string>>;

export function validateCertificateForm(
  input: CertificateFormInput,
): { ok: true; values: CertificateFormValues } | { ok: false; errors: CertificateFormErrors } {
  const result = certificateFormSchema.safeParse(input);
  if (result.success) return { ok: true, values: result.data };
  const errors: CertificateFormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in errors)) {
      errors[key as keyof CertificateFormInput] = issue.message;
    }
  }
  return { ok: false, errors };
}

export function formatMarks(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

export function formatIssueDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function csvCell(value: string | number): string {
  let text = String(value);
  // Stop spreadsheet apps from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export interface CertificateCsvRow {
  certificate_number: string;
  student_name: string;
  course_name: string;
  grade: string;
  marks: number;
  total_marks: number;
  issue_date: string;
  status: string;
}

export function certificatesToCsv(rows: readonly CertificateCsvRow[]): string {
  const header = [
    "Certificate Number",
    "Student Name",
    "Course",
    "Grade",
    "Obtained Marks",
    "Total Marks",
    "Issue Date",
    "Status",
  ];
  const lines = rows.map((r) =>
    [
      r.certificate_number,
      r.student_name,
      r.course_name,
      r.grade,
      formatMarks(r.marks),
      formatMarks(r.total_marks),
      r.issue_date,
      r.status,
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...lines].join("\r\n");
}
