import logo from "@/assets/tnr-logo.png.asset.json";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Brand({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-3", className)}>
      <span className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background px-1 ring-1 ring-border">
        <img src={logo.url} alt="" width={64} height={44} className="size-full object-contain" />
      </span>
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block truncate font-display text-[15px] font-extrabold tracking-[0.14em]",
            tone === "dark" ? "text-navy-foreground" : "text-navy",
          )}
        >
          {SITE.line1}
        </span>
        <span
          className={cn(
            "block truncate text-[10px] font-semibold tracking-[0.2em]",
            tone === "dark" ? "text-cyan" : "text-cyan-strong",
          )}
        >
          {SITE.line2}
        </span>
      </span>
    </span>
  );
}
