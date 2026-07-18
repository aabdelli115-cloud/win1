"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";
import { MerchantSidebar } from "@/features/dashboard/ui/merchant-sidebar";
import { MerchantTopNav } from "@/features/dashboard/ui/merchant-top-nav";

type DashboardShellProps = {
  children: ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="relative min-h-screen bg-surface">
      <MerchantSidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setCollapsed(!collapsed)}
      />

      <div
        className={cn(
          "relative flex min-h-screen flex-col transition-all duration-300",
          collapsed ? "lg:ps-[76px]" : "lg:ps-[17.5rem]",
        )}
      >
        <MerchantTopNav onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 bg-surface">{children}</main>
      </div>
    </div>
  );
}
