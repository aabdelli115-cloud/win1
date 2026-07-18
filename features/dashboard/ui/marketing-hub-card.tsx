"use client";

import type { LucideIcon } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/shared/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale } from "next-intl";
import { isRtlLocale, type Locale } from "@/shared/i18n/config";

type MarketingHubCardProps = {
  title: string;
  description: string;
  href?: string;
  icon: LucideIcon;
  comingSoon?: boolean;
  comingSoonLabel?: string;
};

export function MarketingHubCard({
  title,
  description,
  href,
  icon: Icon,
  comingSoon = false,
  comingSoonLabel,
}: MarketingHubCardProps) {
  const locale = useLocale() as Locale;
  const rtl = isRtlLocale(locale);
  const Chevron = rtl ? ChevronLeft : ChevronRight;

  const content = (
    <Card
      className={cn(
        "group transition-all duration-200",
        !comingSoon && href && "hover:border-primary/30 hover:shadow-soft-lg cursor-pointer",
        comingSoon && "opacity-75",
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Icon className="size-5 text-primary" aria-hidden />
          </div>
          {!comingSoon && href ? (
            <Chevron
              className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              aria-hidden
            />
          ) : comingSoonLabel ? (
            <Badge variant="secondary">{comingSoonLabel}</Badge>
          ) : null}
        </div>
        <CardTitle className="text-base pt-2">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  );

  if (comingSoon || !href) {
    return content;
  }

  return <Link href={href}>{content}</Link>;
}
