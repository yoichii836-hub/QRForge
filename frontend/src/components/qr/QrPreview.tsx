import { cn } from "@/lib/utils";
import { ReadabilityReport } from "@/types";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function QrSvgPreview({ svg, className }: { svg: string | null; className?: string }) {
  if (!svg) {
    return (
      <div className={cn("aspect-square w-full rounded-xl skeleton", className)} />
    );
  }
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={svg}
        initial={{ opacity: 0.35, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn("flex aspect-square w-full items-center justify-center", className)}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </AnimatePresence>
  );
}

export function ReadabilityBadge({ report }: { report: ReadabilityReport | null }) {
  if (!report) return null;

  const config = {
    Excellent: { icon: CheckCircle2, className: "text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400" },
    Good: { icon: AlertTriangle, className: "text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400" },
    "Needs Attention": { icon: XCircle, className: "text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400" },
  }[report.score];

  if (!config) return null;
  const Icon = config.icon;

  return (
    <div role="status" className={cn("space-y-1.5 rounded-lg p-3", config.className)}>
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4" />
        Readability: {report.score}
      </div>
      {report.issues.length > 0 && (
        <ul className="text-xs space-y-1 pl-6 list-disc opacity-90">
          {report.issues.map((issue, i) => (
            <li key={i}>{issue}</li>
          ))}
        </ul>
      )}
      <p className="text-[11px] opacity-75 pl-6">Contrast ratio: {report.contrastRatio}:1</p>
    </div>
  );
}
