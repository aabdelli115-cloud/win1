"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Heart, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link } from "@/shared/i18n/navigation";
import { installAppAction } from "@/features/apps/actions/install-actions";
import { toggleFavoriteAction } from "@/features/apps/actions/review-actions";
import {
  formatAppDate,
  formatAppRating,
  formatInstallCount,
  formatPrice,
} from "@/features/apps/lib/format";
import { translateAppError } from "@/features/apps/lib/i18n";
import type { MarketplaceAppRow } from "@/features/apps/lib/types";
import { AppLogo } from "@/features/apps/ui/app-logo";

type MarketplaceAppCardProps = {
  app: MarketplaceAppRow;
};

export function MarketplaceAppCard({ app }: MarketplaceAppCardProps) {
  const t = useTranslations("apps");
  const [pending, startTransition] = useTransition();
  const [favorited, setFavorited] = useState(app.isFavorite);
  const [installed, setInstalled] = useState(app.isInstalled);

  const handleInstall = () => {
    startTransition(async () => {
      const result = await installAppAction(app.slug);
      if (result.success) {
        setInstalled(true);
        toast.success(t("toast.installed"));
      } else {
        toast.error(translateAppError(t, result.error));
      }
    });
  };

  const handleFavorite = () => {
    startTransition(async () => {
      const result = await toggleFavoriteAction(app.id);
      if (result.success) {
        setFavorited(result.data.favorited);
      } else {
        toast.error(translateAppError(t, result.error));
      }
    });
  };

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <AppLogo logoKey={app.logoKey} name={app.name} />
            <div className="min-w-0">
              <CardTitle className="truncate text-base">
                <Link href={`/dashboard/apps/${app.slug}`} className="hover:underline">
                  {app.name}
                </Link>
              </CardTitle>
              <CardDescription className="mt-1 line-clamp-2">
                {app.shortDescription}
              </CardDescription>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-8 shrink-0 p-0"
            onClick={handleFavorite}
            disabled={pending}
            aria-pressed={favorited}
            aria-label={favorited ? t("card.unfavorite") : t("card.favorite")}
          >
            <Heart
              className={`size-4 ${favorited ? "fill-destructive text-destructive" : ""}`}
              aria-hidden
            />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 pt-0">
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{t(`categories.${app.category}`)}</Badge>
          {app.featured ? <Badge variant="accent">{t("card.featured")}</Badge> : null}
          <Badge variant="secondary">{formatPrice(app.priceAmount, app.currency)}</Badge>
        </div>

        <dl className="grid gap-1.5 text-xs text-muted-foreground">
          <div className="flex justify-between gap-2">
            <dt>{t("card.developer")}</dt>
            <dd className="truncate text-foreground">
              {app.developer.companyName}
              {app.developer.verified ? " ✓" : ""}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt>{t("card.rating")}</dt>
            <dd className="flex items-center gap-1 text-foreground">
              <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
              {formatAppRating(app.averageRating)} ({app.reviewCount})
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>{t("card.downloads")}</dt>
            <dd className="text-foreground">{formatInstallCount(app.installCount)}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>{t("card.version")}</dt>
            <dd className="text-foreground">{app.latestVersion?.version ?? "—"}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt>{t("card.updated")}</dt>
            <dd className="text-foreground">{formatAppDate(app.updatedAt)}</dd>
          </div>
        </dl>
      </CardContent>

      <CardFooter className="flex gap-2 pt-0">
        <Button variant="outline" className="flex-1" asChild>
          <Link href={`/dashboard/apps/${app.slug}`}>{t("card.details")}</Link>
        </Button>
        {installed ? (
          <Button className="flex-1" variant="secondary" asChild>
            <Link href="/dashboard/apps/installed">{t("card.manage")}</Link>
          </Button>
        ) : (
          <Button className="flex-1" onClick={handleInstall} disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {t("card.install")}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
