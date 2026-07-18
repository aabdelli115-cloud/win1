"use client";

import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

type FloatingProgressProps = {
  current: number;
  total: number;
  label: string;
  visible: boolean;
};

export function FloatingProgress({
  current,
  total,
  label,
  visible,
}: FloatingProgressProps) {
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <motion.div
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : -12,
        pointerEvents: visible ? "auto" : "none",
      }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-5 inset-x-0 z-50 flex justify-center px-4"
    >
      <div
        className={cn(
          "winmax-card flex min-w-[220px] max-w-md flex-col gap-2 rounded-2xl border border-white/40 px-5 py-3 shadow-lg backdrop-blur-xl",
          "dark:border-white/10",
        )}
      >
        <div className="flex items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
          <span>{label}</span>
          <span dir="ltr">{Math.round(progress)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted/80">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </motion.div>
  );
}
