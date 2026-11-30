import { STATUS_LABELS, type CertificateStatus } from "@/lib/certificates";
import { cn } from "@/lib/utils";

const STYLES: Record<CertificateStatus, string> = {
  active: "bg-success-soft text-success ring-success/30",
  revoked: "bg-destructive-soft text-destructive ring-destructive/25",
  pending: "bg-warning-soft text-warning ring-warning/30",
};

export function StatusBadge({ status }: { status: CertificateStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
