"use client";

import type { ReactNode } from "react";
import { BarChart3, Bot, FileText, ImageIcon } from "lucide-react";
import { Link, usePathname } from "@/shared/i18n/navigation";
import { WinMaxLogo } from "@/shared/ui/winmax-logo";
import { cn } from "@/shared/lib/utils";

const routes = [
  { href: "/ai/content", label: "Content Studio", icon: FileText },
  { href: "/ai/images", label: "Image Studio", icon: ImageIcon },
  { href: "/ai/assistant", label: "Assistant", icon: Bot },
  { href: "/ai/analytics", label: "AI Analytics", icon: BarChart3 },
] as const;

export function AiShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="bg-surface min-h-screen">
      <header className="border-border bg-background border-b">
        <div className="mx-auto flex max-w-[1500px] items-center gap-6 px-4 py-3 sm:px-6">
          <Link href="/ai/content" className="flex items-center gap-2">
            <WinMaxLogo size="sm" />
            <span className="font-semibold">WinMax AI</span>
          </Link>
          <nav
            className="flex min-w-0 flex-1 gap-1 overflow-x-auto"
            aria-label="AI studios"
          >
            {routes.map(({ href, label, icon: Icon }) => {
              const active =
                pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
