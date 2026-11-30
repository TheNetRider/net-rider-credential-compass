import { describe, expect, it } from "vitest";

import {
  certificatesToCsv,
  formatCertificateNumber,
  normalizeCertificateNumber,
  validateCertificateForm,
  type CertificateFormInput,
} from "@/lib/certificates";

const valid: CertificateFormInput = {
  student_name: "Ayesha Khan",
  certificate_number: "TNR-2026-0001",
  course_name: "Web Development",
  grade: "A+",
  marks: "92",
  total_marks: "100",
  issue_date: "2026-03-15",
  status: "active",
};

describe("certificate numbers", () => {
  it("follow the TNR-year-0001 format", () => {
    expect(formatCertificateNumber(2026, 1)).toBe("TNR-2026-0001");
    expect(formatCertificateNumber(2026, 3)).toBe("TNR-2026-0003");
  });

  it("ignore spaces and letter case", () => {
    expect(normalizeCertificateNumber("  tnr - 2026 - 0001 ")).toBe("TNR-2026-0001");
  });

  it("allow a custom number", () => {
    const result = validateCertificateForm({ ...valid, certificate_number: "custom-77" });
    expect(result.ok && result.values.certificate_number).toBe("CUSTOM-77");
  });
});

describe("certificate form rules", () => {
  it("accepts a complete certificate", () => {
    const result = validateCertificateForm(valid);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.values.marks).toBe(92);
  });

  it("rejects obtained marks above total marks", () => {
    const result = validateCertificateForm({ ...valid, marks: "101" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.marks).toMatch(/cannot be more than total/i);
  });

  it("rejects zero total marks, negative marks and non-numbers", () => {
    expect(validateCertificateForm({ ...valid, marks: "0", total_marks: "0" }).ok).toBe(false);
    expect(validateCertificateForm({ ...valid, marks: "-1" }).ok).toBe(false);
    expect(validateCertificateForm({ ...valid, marks: "ninety" }).ok).toBe(false);
  });

  it("requires every field", () => {
    for (const key of ["student_name", "certificate_number", "course_name", "grade", "marks", "total_marks", "issue_date"] as const) {
      const result = validateCertificateForm({ ...valid, [key]: "" });
      expect(result.ok, key).toBe(false);
    }
  });
});

describe("CSV export", () => {
  it("quotes commas and neutralises spreadsheet formulas", () => {
    const csv = certificatesToCsv([
      {
        certificate_number: "TNR-2026-0001",
        student_name: "=cmd()",
        course_name: "SEO, Local SEO",
        grade: "A",
        marks: 80,
        total_marks: 100,
        issue_date: "2026-03-15",
        status: "active",
      },
    ]);
    const line = csv.split("\r\n")[1];
    expect(line).toBe(`TNR-2026-0001,'=cmd(),"SEO, Local SEO",A,80,100,2026-03-15,active`);
  });
});
