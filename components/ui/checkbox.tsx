"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export type CheckboxProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange"
> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  ({ className, checked = false, onCheckedChange, disabled, ...props }, ref) => {
    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        ref={ref}
        disabled={disabled}
        onClick={() => onCheckedChange?.(!checked)}
        className={cn(
          "peer flex size-4 shrink-0 items-center justify-center rounded border border-border/80 bg-surface-elevated/60 shadow-soft transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked && "border-primary bg-primary text-primary-foreground",
          className,
        )}
        {...props}
      >
        {checked ? <Check className="size-3" strokeWidth={3} aria-hidden /> : null}
      </button>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
