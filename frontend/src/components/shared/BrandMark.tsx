import { QrCode } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  showName?: boolean;
  compact?: boolean;
  className?: string;
}

export function BrandMark({ showName = true, compact = false, className }: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-[9px] bg-primary-600 text-white shadow-soft",
          compact ? "h-8 w-8" : "h-9 w-9"
        )}
        aria-hidden="true"
      >
        <QrCode className={compact ? "h-4 w-4" : "h-[18px] w-[18px]"} strokeWidth={2.2} />
      </span>
      {showName && <span className={cn("font-semibold tracking-[-0.02em]", compact ? "text-base" : "text-lg")}>QRForge</span>}
    </span>
  );
}
