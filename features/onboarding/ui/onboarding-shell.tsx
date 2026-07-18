"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/shared/lib/utils";

type OnboardingShellProps = {
  children: ReactNode;
  progress?: ReactNode;
};

export function OnboardingShell({ children, progress }: OnboardingShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0 winmax-surface-blue opacity-50" />

      {progress}

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl">{children}</div>
      </div>
    </div>
  );
}

type StepPanelProps = {
  children: ReactNode;
  className?: string;
};

export function StepPanel({ children, className }: StepPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("w-full", className)}
    >
      {children}
    </motion.div>
  );
}

type StepHeadingProps = {
  title: string;
  subtitle?: string;
  className?: string;
};

export function StepHeading({ title, subtitle, className }: StepHeadingProps) {
  return (
    <div className={cn("mb-8 space-y-3 text-center sm:mb-10", className)}>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
      {subtitle ? (
        <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg">{subtitle}</p>
      ) : null}
    </div>
  );
}
