"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Code, Loader2, Rocket } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import {
  createDeveloperAppAction,
  publishDeveloperAppAction,
  registerDeveloperAction,
} from "@/features/apps/actions/developer-actions";
import {
  MARKETPLACE_CATEGORIES,
} from "@/features/apps/lib/constants";
import { formatAppDate, formatInstallCount } from "@/features/apps/lib/format";
import { translateAppError } from "@/features/apps/lib/i18n";
import type { DeveloperAppRow } from "@/features/apps/lib/types";
import { AppsNav } from "@/features/apps/ui/apps-nav";

type DeveloperDashboardClientProps = {
  developer: {
    id: string;
    companyName: string;
    slug: string;
    verified: boolean;
  } | null;
  apps: DeveloperAppRow[];
};

export function DeveloperDashboardClient({
  developer,
  apps,
}: DeveloperDashboardClientProps) {
  const t = useTranslations("apps");
  const [pending, startTransition] = useTransition();
  const [showRegister, setShowRegister] = useState(!developer);
  const [showCreate, setShowCreate] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [devSlug, setDevSlug] = useState("");
  const [appName, setAppName] = useState("");
  const [appSlug, setAppSlug] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("marketing");
  const [version, setVersion] = useState("1.0.0");

  const run = (fn: () => Promise<{ success: boolean; error?: string }>) => {
    startTransition(async () => {
      const result = await fn();
      if (result.success) {
        toast.success(t("toast.success"));
        window.location.reload();
      } else {
        toast.error(translateAppError(t, result.error));
      }
    });
  };

  return (
    <>
      <PageHeader title={t("developer.title")} description={t("developer.subtitle")} />
      <AppsNav />

      {!developer ? (
        <Card>
          <CardHeader>
            <CardTitle>{t("developer.register")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {showRegister ? (
              <>
                <Input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder={t("developer.companyName")}
                />
                <Input
                  value={devSlug}
                  onChange={(e) => setDevSlug(e.target.value)}
                  placeholder={t("developer.slug")}
                />
                <Button
                  disabled={pending}
                  onClick={() =>
                    run(() =>
                      registerDeveloperAction({
                        companyName,
                        slug: devSlug,
                      }),
                    )
                  }
                >
                  {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                  {t("developer.registerSubmit")}
                </Button>
              </>
            ) : (
              <EmptyState
                icon={Code}
                title={t("developer.notRegistered")}
                description={t("developer.notRegisteredDescription")}
                action={{ label: t("developer.register"), onClick: () => setShowRegister(true) }}
              />
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="mb-6">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{developer.companyName}</p>
                <p className="text-sm text-muted-foreground">@{developer.slug}</p>
              </div>
              <Badge variant={developer.verified ? "success" : "outline"}>
                {developer.verified ? t("developer.verified") : t("developer.unverified")}
              </Badge>
            </CardContent>
          </Card>

          <div className="mb-4 flex justify-end">
            <Button onClick={() => setShowCreate((v) => !v)}>
              {t("developer.createApp")}
            </Button>
          </div>

          {showCreate ? (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>{t("developer.createApp")}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                <Input value={appName} onChange={(e) => setAppName(e.target.value)} placeholder={t("developer.appName")} />
                <Input value={appSlug} onChange={(e) => setAppSlug(e.target.value)} placeholder={t("developer.appSlug")} />
                <Input
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder={t("developer.shortDescription")}
                  className="sm:col-span-2"
                />
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("developer.description")}
                  className="sm:col-span-2"
                  rows={4}
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
                >
                  {MARKETPLACE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`categories.${cat}`)}
                    </option>
                  ))}
                </select>
                <Input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="1.0.0" />
                <Button
                  className="sm:col-span-2"
                  disabled={pending}
                  onClick={() =>
                    run(() =>
                      createDeveloperAppAction({
                        name: appName,
                        slug: appSlug,
                        shortDescription,
                        description,
                        category,
                        logoKey: "puzzle",
                        visibility: "draft",
                        pricingType: "free",
                        version,
                      }),
                    )
                  }
                >
                  {t("developer.createSubmit")}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {apps.length === 0 ? (
            <EmptyState
              icon={Code}
              title={t("developer.noApps")}
              description={t("developer.noAppsDescription")}
            />
          ) : (
            <div className="grid gap-4">
              {apps.map((app) => (
                <Card key={app.id}>
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{app.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {t(`categories.${app.category}`)} · v{app.latestVersion ?? "—"}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatInstallCount(app.installCount)} {t("detail.downloads")} ·{" "}
                        {formatAppDate(app.updatedAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{t(`visibility.${app.visibility}`)}</Badge>
                      {app.visibility !== "public" ? (
                        <Button
                          size="sm"
                          disabled={pending}
                          onClick={() => run(() => publishDeveloperAppAction(app.id))}
                        >
                          <Rocket className="size-4" aria-hidden />
                          {t("developer.publish")}
                        </Button>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
