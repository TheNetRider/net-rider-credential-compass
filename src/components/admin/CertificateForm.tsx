import { Loader2, RefreshCw } from "lucide-react";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CERTIFICATE_STATUSES,
  STATUS_LABELS,
  isCertificateStatus,
  validateCertificateForm,
  type CertificateFormErrors,
  type CertificateFormInput,
  type CertificateFormValues,
} from "@/lib/certificates";

export const EMPTY_CERTIFICATE_FORM: CertificateFormInput = {
  student_name: "",
  certificate_number: "",
  course_name: "",
  grade: "",
  marks: "",
  total_marks: "100",
  issue_date: "",
  status: "active",
};

interface Props {
  initial: CertificateFormInput;
  submitLabel: string;
  pending: boolean;
  onSubmit: (values: CertificateFormValues) => void;
  onGenerateNumber?: () => Promise<string>;
  secondaryAction?: ReactNode;
}

export function CertificateForm({
  initial,
  submitLabel,
  pending,
  onSubmit,
  onGenerateNumber,
  secondaryAction,
}: Props) {
  const uid = useId();
  const [form, setForm] = useState<CertificateFormInput>(initial);
  const [errors, setErrors] = useState<CertificateFormErrors>({});
  const [generating, setGenerating] = useState(false);

  // A new `initial` object resets the form. When it has no number yet, the next free
  // number is filled in, but never over something the administrator has typed meanwhile.
  useEffect(() => {
    setForm(initial);
    setErrors({});
    if (!onGenerateNumber || initial.certificate_number) return;
    let cancelled = false;
    onGenerateNumber()
      .then((number) => {
        if (cancelled) return;
        setForm((prev) => (prev.certificate_number ? prev : { ...prev, certificate_number: number }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  function set<K extends keyof CertificateFormInput>(key: K, value: CertificateFormInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function generate() {
    if (!onGenerateNumber) return;
    setGenerating(true);
    try {
      set("certificate_number", await onGenerateNumber());
    } catch {
      setErrors((prev) => ({
        ...prev,
        certificate_number: "A number could not be generated. Enter one yourself.",
      }));
    } finally {
      setGenerating(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = validateCertificateForm(form);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onSubmit(result.values);
  }

  const field = (name: keyof CertificateFormInput) => ({
    id: `${uid}-${name}`,
    "aria-invalid": errors[name] ? (true as const) : undefined,
    "aria-describedby": errors[name] ? `${uid}-${name}-error` : undefined,
  });

  const error = (name: keyof CertificateFormInput) =>
    errors[name] ? (
      <p id={`${uid}-${name}-error`} role="alert" className="text-sm text-destructive">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${uid}-student_name`}>Student Full Name</Label>
        <Input
          {...field("student_name")}
          value={form.student_name}
          onChange={(e) => set("student_name", e.target.value)}
          maxLength={120}
          autoComplete="off"
        />
        {error("student_name")}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${uid}-certificate_number`}>Certificate Number</Label>
        <div className="flex gap-2">
          <Input
            {...field("certificate_number")}
            value={form.certificate_number}
            onChange={(e) => set("certificate_number", e.target.value)}
            placeholder="TNR-2026-0001"
            maxLength={48}
            autoComplete="off"
            spellCheck={false}
            className="font-mono uppercase"
          />
          {onGenerateNumber ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => void generate()}
              disabled={generating}
              className="shrink-0"
            >
              {generating ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw aria-hidden="true" />
              )}
              Generate
            </Button>
          ) : null}
        </div>
        {error("certificate_number")}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${uid}-course_name`}>Course Name</Label>
        <Input
          {...field("course_name")}
          value={form.course_name}
          onChange={(e) => set("course_name", e.target.value)}
          maxLength={160}
          autoComplete="off"
        />
        {error("course_name")}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${uid}-grade`}>Grade</Label>
        <Input
          {...field("grade")}
          value={form.grade}
          onChange={(e) => set("grade", e.target.value)}
          placeholder="e.g. A+"
          maxLength={20}
          autoComplete="off"
        />
        {error("grade")}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${uid}-issue_date`}>Certificate Issue Date</Label>
        <Input
          {...field("issue_date")}
          type="date"
          value={form.issue_date}
          onChange={(e) => set("issue_date", e.target.value)}
        />
        {error("issue_date")}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${uid}-marks`}>Obtained Marks</Label>
        <Input
          {...field("marks")}
          inputMode="decimal"
          value={form.marks}
          onChange={(e) => set("marks", e.target.value)}
          autoComplete="off"
        />
        {error("marks")}
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${uid}-total_marks`}>Total Marks</Label>
        <Input
          {...field("total_marks")}
          inputMode="decimal"
          value={form.total_marks}
          onChange={(e) => set("total_marks", e.target.value)}
          autoComplete="off"
        />
        {error("total_marks")}
      </div>

      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor={`${uid}-status`}>Certificate Status</Label>
        <Select
          value={form.status}
          onValueChange={(v) => {
            if (isCertificateStatus(v)) set("status", v);
          }}
        >
          <SelectTrigger id={`${uid}-status`} className="sm:max-w-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CERTIFICATE_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Only active certificates can be verified by the public.
        </p>
        {error("status")}
      </div>

      <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
        {secondaryAction}
        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
