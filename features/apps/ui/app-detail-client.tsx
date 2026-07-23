"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Check, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Link } from "@/shared/i18n/navigation";
import { installAppAction } from "@/features/apps/actions/install-actions";
import { submitAppReviewAction, toggleFavoriteAction } from "@/features/apps/actions/review-actions";
import {
  formatAppDate,
  formatAppRating,
  formatInstallCount,
  formatPrice,
} from "@/features/apps/lib/format";
import { translateAppError } from "@/features/apps/lib/i18n";
import type { AppDetailData } from "@/features/apps/lib/types";
import { AppsNav } from "@/features/apps/ui/apps-nav";
import { AppLogo } from "@/features/apps/ui/app-logo";

type AppDetailClientProps = {
  app: AppDetailData;
};

export function AppDetailClient({ app }: AppDetailClientProps) {
  const t = useTranslations("apps");
  const [pending, startTransition] = useTransition();
  const [favorited, setFavorited] = useState(app.isFavorite);
  const [installed, setInstalled] = useState(app.isInstalled);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");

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
      }
    });
  };

  const handleReview = () => {
    startTransition(async () => {
      const result = await submitAppReviewAction({
        appId: app.id,
        rating,
        title: reviewTitle || undefined,
        body: reviewBody,
      });
      if (result.success) {
        toast.success(t("toast.reviewSubmitted"));
        setReviewBody("");
        setReviewTitle("");
      } else {
        toast.error(translateAppError(t, result.error));
      }
    });
  };

  return (
    <>
      <AppsNav />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <AppLogo logoKey={app.logoKey} name={app.name} className="size-16 [&>svg]:size-8" />
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-semibold">{app.name}</h1>
              <p className="mt-1 text-muted-foreground">{app.shortDescription}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="outline">{t(`categories.${app.category}`)}</Badge>
                <Badge variant="secondary">{formatPrice(app.priceAmount, app.currency)}</Badge>
                <Badge variant="outline">
                  <Star className="me-1 size-3 fill-amber-400 text-amber-400" aria-hidden />
                  {formatAppRating(app.averageRating)} ({app.reviewCount})
                </Badge>
                <Badge variant="outline">{formatInstallCount(app.installCount)} {t("detail.downloads")}</Badge>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="outline" onClick={handleFavorite} disabled={pending}>
                {favorited ? t("card.unfavorite") : t("card.favorite")}
              </Button>
              {installed ? (
                <Button asChild>
                  <Link href={`/dashboard/apps/installed/${app.installationId}`}>
                    {t("card.manage")}
                  </Link>
                </Button>
              ) : (
                <Button onClick={handleInstall} disabled={pending}>
                  {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                  {t("card.install")}
                </Button>
              )}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("detail.overview")}</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm dark:prose-invert max-w-none">
              <p>{app.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("detail.features")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-2 sm:grid-cols-2">
                {app.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {app.screenshots.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>{t("detail.screenshots")}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {app.screenshots.map((shot) => (
                  <figure key={shot.id} className="overflow-hidden rounded-xl border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={shot.url} alt={shot.caption ?? app.name} className="aspect-video w-full object-cover" />
                    {shot.caption ? (
                      <figcaption className="p-2 text-xs text-muted-foreground">{shot.caption}</figcaption>
                    ) : null}
                  </figure>
                ))}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle>{t("detail.changelog")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {app.changelog.map((entry) => (
                <div key={entry.version} className="border-b border-border/60 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">v{entry.version}</p>
                    <p className="text-xs text-muted-foreground">{formatAppDate(entry.publishedAt)}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{entry.changelog}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("detail.reviews")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {app.reviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t("detail.noReviews")}</p>
              ) : (
                app.reviews.map((review) => (
                  <div key={review.id} className="border-b border-border/60 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">{review.authorName}</p>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden />
                        {review.rating}
                      </div>
                    </div>
                    {review.title ? <p className="mt-1 text-sm font-medium">{review.title}</p> : null}
                    <p className="mt-1 text-sm text-muted-foreground">{review.body}</p>
                  </div>
                ))
              )}

              {installed ? (
                <div className="rounded-xl border border-border/60 p-4 space-y-3">
                  <p className="text-sm font-medium">{t("detail.writeReview")}</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        className={`rounded p-1 ${rating >= value ? "text-amber-400" : "text-muted-foreground"}`}
                        aria-label={`${value} stars`}
                      >
                        <Star className={`size-5 ${rating >= value ? "fill-current" : ""}`} />
                      </button>
                    ))}
                  </div>
                  <Input
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder={t("detail.reviewTitle")}
                  />
                  <Textarea
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    placeholder={t("detail.reviewBody")}
                    rows={4}
                  />
                  <Button onClick={handleReview} disabled={pending || reviewBody.length < 10}>
                    {t("detail.submitReview")}
                  </Button>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <aside className="w-full space-y-4 lg:w-80">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.meta")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground">{t("card.developer")}</p>
                <p className="font-medium">{app.developer.companyName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t("card.version")}</p>
                <p>{app.latestVersion?.version ?? "—"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t("card.updated")}</p>
                <p>{formatAppDate(app.updatedAt)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">{t("detail.compatibility")}</p>
                <p>{String(app.compatibility.minPlatformVersion ?? "1.0.0")}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.permissions")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {app.permissions.map((permission) => (
                  <li key={permission} className="text-sm">
                    {t(`permissions.${permission}`)}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.pricing")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-medium">{formatPrice(app.priceAmount, app.currency)}</p>
              <p className="text-muted-foreground">{t(`pricingType.${app.pricingType}`)}</p>
              {app.trialDays > 0 ? (
                <p className="text-muted-foreground">{t("detail.trialDays", { days: app.trialDays })}</p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("detail.support")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {app.documentationUrl ? (
                <a href={app.documentationUrl} target="_blank" rel="noopener noreferrer" className="block text-accent hover:underline">
                  {t("detail.documentation")}
                </a>
              ) : null}
              {app.supportUrl ? (
                <a href={app.supportUrl} target="_blank" rel="noopener noreferrer" className="block text-accent hover:underline">
                  {t("detail.supportLink")}
                </a>
              ) : null}
              {app.privacyPolicyUrl ? (
                <a href={app.privacyPolicyUrl} target="_blank" rel="noopener noreferrer" className="block text-accent hover:underline">
                  {t("detail.privacyPolicy")}
                </a>
              ) : null}
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
