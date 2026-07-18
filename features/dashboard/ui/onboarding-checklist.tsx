import { Circle } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type OnboardingItem = {
  label: string;
};

type OnboardingChecklistProps = {
  title: string;
  description: string;
  items: OnboardingItem[];
};

export function OnboardingChecklist({
  title,
  description,
  items,
}: OnboardingChecklistProps) {
  return (
    <div className="winmax-card overflow-hidden">
      <div className="border-b border-border/60 p-6 pb-5">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="p-4 sm:p-6">
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-border/50 bg-surface-elevated/40 px-4 py-3.5 text-sm transition-colors hover:border-border"
            >
              <Circle className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />
              <span className="text-foreground/90">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
