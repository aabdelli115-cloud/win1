"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Sidebar } from "@/components/layout/sidebar";
import { EmptyState } from "@/components/ui/empty-state";
import { Shield } from "lucide-react";

export default function AdminDashboardPage() {
  const t = useTranslations("admin");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        variant="admin"
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
      />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
          <p className="mt-1 text-muted-foreground">{t("subtitle")}</p>
        </div>
        <EmptyState
          icon={Shield}
          title={t("emptyTitle")}
          description={t("emptyDescription")}
          action={{ label: t("emptyAction"), href: "/" }}
        />
      </main>
    </div>
  );
}
