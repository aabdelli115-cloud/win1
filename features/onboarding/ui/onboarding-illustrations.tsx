"use client";

import { motion } from "framer-motion";

export function WelcomeIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      className="relative mx-auto aspect-square w-full max-w-md"
      aria-hidden
    >
      <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-primary/15 via-accent/10 to-transparent" />
      <div className="winmax-card absolute inset-4 rounded-[1.75rem] border border-white/50 p-6 shadow-xl">
        <div className="flex h-full flex-col justify-between">
          <div className="space-y-3">
            <div className="h-3 w-24 rounded-full bg-primary/20" />
            <div className="h-8 w-3/4 rounded-2xl bg-gradient-to-r from-primary to-accent opacity-90" />
            <div className="grid grid-cols-2 gap-3 pt-4">
              {[0, 1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="aspect-[4/3] rounded-2xl bg-muted/70 shadow-soft"
                />
              ))}
            </div>
          </div>
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-2xl shadow-primary"
          >
            🤖
          </motion.div>
        </div>
      </div>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        className="absolute -end-4 top-8 size-20 rounded-full border border-dashed border-primary/30"
      />
    </motion.div>
  );
}

export function SuccessIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto aspect-square w-full max-w-sm"
      aria-hidden
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl"
      />
      <div className="winmax-card relative flex h-full items-center justify-center rounded-[2rem] border border-white/50 shadow-xl">
        <div className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
            className="mx-auto mb-4 flex size-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-accent text-5xl shadow-primary"
          >
            🎉
          </motion.div>
          <div className="mx-auto h-2 w-32 rounded-full bg-primary/20" />
        </div>
      </div>
      {[...Array(6)].map((_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1, 0.5], y: [0, -40] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.25,
            ease: "easeOut",
          }}
          className="absolute text-lg"
          style={{
            left: `${15 + i * 14}%`,
            top: `${20 + (i % 3) * 20}%`,
          }}
        >
          ✦
        </motion.span>
      ))}
    </motion.div>
  );
}

export function PersonalityPreview({
  primary,
  secondary,
  accent,
  surface,
}: {
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
}) {
  return (
    <div
      className="mt-4 overflow-hidden rounded-xl border border-white/60 shadow-soft"
      style={{ backgroundColor: surface }}
    >
      <div className="h-2" style={{ backgroundColor: primary }} />
      <div className="space-y-2 p-3">
        <div className="h-2 w-2/3 rounded-full opacity-80" style={{ backgroundColor: primary }} />
        <div className="grid grid-cols-3 gap-1.5">
          <div className="col-span-2 aspect-video rounded-md" style={{ backgroundColor: secondary }} />
          <div className="rounded-md" style={{ backgroundColor: accent, opacity: 0.85 }} />
        </div>
      </div>
    </div>
  );
}
