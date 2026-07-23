"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link2, Plug, Webhook } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { PageHeader } from "@/shared/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { INTEGRATION_CATALOG } from "@/features/integrations/lib/catalog";
import type {
  IntegrationCategory,
  IntegrationConnectionRow,
  IntegrationProvider,
} from "@/features/integrations/lib/types";

const CATEGORY_FILTERS = [
  "all",
  "advertising",
  "analytics",
  "data",
  "messaging",
  "developer",
] as const;
import { IntegrationCard } from "@/features/integrations/ui/integration-card";
import { IntegrationConfigDialog } from "@/features/integrations/ui/integration-config-dialog";
import { IntegrationsNav } from "@/features/integrations/ui/integrations-nav";

type IntegrationsHomeClientProps = {
  connections: IntegrationConnectionRow[];
  webhookCount: number;
  apiKeyCount: number;
};

export function IntegrationsHomeClient({
  connections,
  webhookCount,
  apiKeyCount,
}: IntegrationsHomeClientProps) {
  const t = useTranslations("integrations");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<
    (typeof CATEGORY_FILTERS)[number]
  >("all");
  const [configProvider, setConfigProvider] = useState<IntegrationProvider | null>(
    null,
  );
  const [dialogOpen, setDialogOpen] = useState(false);

  const connectionMap = useMemo(
    () => new Map(connections.map((c) => [c.provider, c])),
    [connections],
  );

  const cards = useMemo(() => {
    return INTEGRATION_CATALOG.filter((definition) => {
      const matchesCategory =
        category === "all" || definition.category === category;
      const name = t(`providers.${definition.provider}.name`).toLowerCase();
      const desc = t(`providers.${definition.provider}.description`).toLowerCase();
      const q = search.toLowerCase().trim();
      const matchesSearch = !q || name.includes(q) || desc.includes(q);
      return matchesCategory && matchesSearch;
    }).map((definition) => ({
      definition,
      connection: connectionMap.get(definition.provider) ?? null,
    }));
  }, [category, search, connectionMap, t]);

  const connectedCount = connections.filter((c) => c.status === "connected").length;

  const openConfigure = (provider: IntegrationProvider) => {
    setConfigProvider(provider);
    setDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title={t("home.title")}
        description={t("home.subtitle")}
      />

      <IntegrationsNav />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/60 bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("home.stats.connected")}</p>
          <p className="mt-1 text-2xl font-semibold">{connectedCount}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("home.stats.webhooks")}</p>
          <p className="mt-1 text-2xl font-semibold">{webhookCount}</p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-4">
          <p className="text-sm text-muted-foreground">{t("home.stats.apiKeys")}</p>
          <p className="mt-1 text-2xl font-semibold">{apiKeyCount}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("home.searchPlaceholder")}
          className="sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {t(`categories.${cat}`)}
            </button>
          ))}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground">
          {t("home.developerTools")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/integrations/webhooks"
            className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/30"
          >
            <Webhook className="size-5 text-accent" aria-hidden />
            <div>
              <p className="font-medium">{t("nav.webhooks")}</p>
              <p className="text-sm text-muted-foreground">{t("home.webhooksHint")}</p>
            </div>
          </Link>
          <Link
            href="/dashboard/integrations/api-keys"
            className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:border-primary/30"
          >
            <Link2 className="size-5 text-accent" aria-hidden />
            <div>
              <p className="font-medium">{t("nav.apiKeys")}</p>
              <p className="text-sm text-muted-foreground">{t("home.apiKeysHint")}</p>
            </div>
          </Link>
        </div>
      </section>

      {cards.length === 0 ? (
        <EmptyState
          icon={Plug}
          title={t("home.emptyTitle")}
          description={t("home.emptyDescription")}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((data) => (
            <IntegrationCard
              key={data.definition.provider}
              data={data}
              onConfigure={openConfigure}
            />
          ))}
        </div>
      )}

      <IntegrationConfigDialog
        provider={configProvider}
        connection={
          configProvider ? connectionMap.get(configProvider) ?? null : null
        }
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
