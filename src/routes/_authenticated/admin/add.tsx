import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { CertificateForm, EMPTY_CERTIFICATE_FORM } from "@/components/admin/CertificateForm";
import { Button } from "@/components/ui/button";
import {
  certificateKeys,
  createCertificate,
  nextCertificateNumber,
} from "@/lib/certificate-queries";
import type { CertificateFormInput } from "@/lib/certificates";

export const Route = createFileRoute("/_authenticated/admin/add")({
  component: AddCertificate,
});

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function AddCertificate() {
  const queryClient = useQueryClient();
  const [initial, setInitial] = useState<CertificateFormInput>(() => ({
    ...EMPTY_CERTIFICATE_FORM,
    issue_date: todayIso(),
  }));

  async function freshForm() {
    let number = "";
    try {
      number = await nextCertificateNumber();
    } catch {
      number = "";
    }
    setInitial({ ...EMPTY_CERTIFICATE_FORM, issue_date: todayIso(), certificate_number: number });
  }

  useEffect(() => {
    void freshForm();
  }, []);

  const create = useMutation({
    mutationFn: createCertificate,
    onSuccess: async (certificate) => {
      toast.success(`Certificate ${certificate.certificate_number} saved`, {
        description: `${certificate.student_name} — ${certificate.course_name}`,
      });
      await queryClient.invalidateQueries({ queryKey: certificateKeys.all });
      await freshForm();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "The certificate could not be saved.");
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Add Certificate</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The next certificate number is filled in for you. You can replace it with your own.
        </p>
      </div>
      <div className="rounded-xl border border-border bg-card p-6 shadow-card sm:p-8">
        <CertificateForm
          initial={initial}
          submitLabel="Save Certificate"
          pending={create.isPending}
          onSubmit={(values) => create.mutate(values)}
          onGenerateNumber={nextCertificateNumber}
          secondaryAction={
            <Button asChild variant="outline">
              <Link to="/admin/certificates">View all certificates</Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}
