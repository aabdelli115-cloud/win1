import type { LucideIcon } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/utils";

type QuickAction = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type QuickActionsProps = {
  title: string;
  actions: QuickAction[];
};

export function QuickActions({ title, actions }: QuickActionsProps) {
  return (
    <div className="winmax-card h-full">
      <div className="border-b border-border/60 px-6 py-5">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
      </div>
      <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className={cn(
                "group flex items-center gap-3 rounded-xl border border-border/50 bg-surface-elevated/30 px-4 py-3.5",
                "text-sm font-medium text-foreground/90 transition-all duration-200",
                "hover:border-primary/20 hover:bg-primary/5 hover:text-primary",
              )}
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-primary/5 transition-colors group-hover:bg-primary/10">
                <Icon className="size-4 text-primary" aria-hidden />
              </div>
              <span>{action.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
