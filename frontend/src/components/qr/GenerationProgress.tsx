import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Preparing", "Encoding", "Validating", "Ready"];

export function GenerationProgress({ activeStep }: { activeStep: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-2">
      {STEPS.map((step, i) => (
        <div key={step} className="flex items-center gap-2">
          <div
            className={cn(
              "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors",
              i < activeStep ? "bg-primary-600 text-white" : i === activeStep ? "bg-primary-100 text-primary-700 dark:bg-primary-900/40" : "bg-secondary text-muted-foreground"
            )}
          >
            <AnimatePresence mode="wait">
              {i < activeStep ? (
                <motion.div key="check" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <Check className="h-3 w-3" />
                </motion.div>
              ) : (
                <span>{i + 1}</span>
              )}
            </AnimatePresence>
          </div>
          {i < STEPS.length - 1 && <div className={cn("h-px w-6", i < activeStep ? "bg-primary-600" : "bg-border")} />}
        </div>
      ))}
    </div>
  );
}
