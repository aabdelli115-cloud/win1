"use client";

import { useEffect, useState } from "react";
import { cn } from "@/shared/lib/utils";

type TimeRemaining = {
  total: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function computeRemaining(endDate: string): TimeRemaining {
  const total = Math.max(0, new Date(endDate).getTime() - Date.now());
  const days = Math.floor(total / 86_400_000);
  const hours = Math.floor((total % 86_400_000) / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1_000);
  return { total, days, hours, minutes, seconds };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

type TimeUnitProps = {
  value: number;
  label: string;
};

function TimeUnit({ value, label }: TimeUnitProps) {
  return (
    <div className="flex min-w-[4.5rem] flex-col items-center rounded-xl border border-border bg-card px-3 py-2 shadow-soft">
      <span className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
        {pad(value)}
      </span>
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

export type CountdownClientProps = {
  endDate: string;
  showDays?: boolean;
  expiredLabel?: string;
  className?: string;
  dayLabel?: string;
  hourLabel?: string;
  minuteLabel?: string;
  secondLabel?: string;
};

export function CountdownClient({
  endDate,
  showDays = true,
  expiredLabel = "Offer expired",
  className,
  dayLabel = "Days",
  hourLabel = "Hours",
  minuteLabel = "Minutes",
  secondLabel = "Seconds",
}: CountdownClientProps) {
  const [remaining, setRemaining] = useState<TimeRemaining>(() =>
    computeRemaining(endDate),
  );

  useEffect(() => {
    setRemaining(computeRemaining(endDate));
    const intervalId = window.setInterval(() => {
      setRemaining(computeRemaining(endDate));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [endDate]);

  if (remaining.total <= 0) {
    return (
      <p
        className={cn(
          "text-center text-lg font-semibold text-destructive",
          className,
        )}
        role="status"
      >
        {expiredLabel}
      </p>
    );
  }

  return (
    <div
      className={cn("flex flex-wrap justify-center gap-3 sm:gap-4", className)}
      role="timer"
      aria-live="polite"
      aria-atomic="true"
    >
      {showDays ? <TimeUnit value={remaining.days} label={dayLabel} /> : null}
      <TimeUnit value={remaining.hours} label={hourLabel} />
      <TimeUnit value={remaining.minutes} label={minuteLabel} />
      <TimeUnit value={remaining.seconds} label={secondLabel} />
    </div>
  );
}
