"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  BadgeCheck,
  Headphones,
  RefreshCw,
  Shield,
  Star,
  Truck,
  type LucideIcon,
} from "lucide-react";
import {
  resolveSectionStyles,
  sanitizeCustomHtml,
  stylesToCss,
} from "@/features/pages/lib/history/document-reducer";
import type {
  DeviceBreakpoint,
  PageDocument,
  PageSection,
  SectionStyles,
} from "@/features/pages/lib/types";
import { cn } from "@/shared/lib/utils";
import { CountdownClient } from "@/features/pages/ui/sections/countdown-client";

type PublicPageRendererProps = {
  document: PageDocument;
  breakpoint?: DeviceBreakpoint;
  preview?: boolean;
};

type SectionBlockProps = {
  section: PageSection;
  breakpoint: DeviceBreakpoint;
  preview: boolean;
};

type SectionShellProps = {
  section: PageSection;
  breakpoint: DeviceBreakpoint;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  as?: "section" | "footer" | "div";
};

const ICON_MAP: Record<string, LucideIcon> = {
  truck: Truck,
  star: Star,
  headphones: Headphones,
  shield: Shield,
  refresh: RefreshCw,
  "badge-check": BadgeCheck,
};

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asArray<T = Record<string, unknown>>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function alignmentClass(alignment: string): string {
  switch (alignment) {
    case "start":
      return "text-start items-start";
    case "end":
      return "text-end items-end";
    default:
      return "text-center items-center";
  }
}

function gridColsClass(columns: number): string {
  if (columns <= 1) return "grid-cols-1";
  if (columns === 2) return "grid-cols-1 sm:grid-cols-2";
  if (columns === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
  return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
}

function videoEmbedUrl(url: string): string | null {
  if (!url) return null;
  const youtubeMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/,
  );
  if (youtubeMatch) {
    return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
  }
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return url;
}

function whatsappHref(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return `https://wa.me/${digits}${text ? `?text=${text}` : ""}`;
}

function SectionIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? Star;
  return <Icon className={cn("size-6 shrink-0 text-primary", className)} aria-hidden />;
}

function SectionShell({
  section,
  breakpoint,
  children,
  className,
  innerClassName,
  as: Tag = "section",
}: SectionShellProps) {
  const resolved = resolveSectionStyles(section.styles, breakpoint);
  const css = stylesToCss(resolved);
  const hasOverlay = Boolean(resolved.backgroundImage && resolved.overlayColor);

  const shellStyle: CSSProperties = {
    ...css,
    backgroundRepeat: "no-repeat",
  };

  return (
    <Tag
      id={section.id}
      data-section-type={section.type}
      className={cn("relative w-full bg-background text-foreground", className)}
      style={shellStyle}
    >
      {hasOverlay ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: resolved.overlayColor,
            opacity: resolved.overlayOpacity ?? 0.5,
          }}
          aria-hidden
        />
      ) : null}
      <div className={cn("relative z-10 mx-auto w-full max-w-6xl", innerClassName)}>
        {children}
      </div>
    </Tag>
  );
}

function PrimaryButton({
  href,
  label,
  preview,
  className,
}: {
  href: string;
  label: string;
  preview?: boolean;
  className?: string;
}) {
  if (preview) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft",
          className,
        )}
      >
        {label}
      </span>
    );
  }

  return (
    <a
      href={href || "#"}
      className={cn(
        "inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      {label}
    </a>
  );
}

function SectionHeading({
  title,
  subtitle,
  className,
}: {
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  if (!title && !subtitle) return null;
  return (
    <header className={cn("mb-8 space-y-2", className)}>
      {title ? (
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h2>
      ) : null}
      {subtitle ? (
        <p className="max-w-2xl text-base text-muted-foreground">{subtitle}</p>
      ) : null}
    </header>
  );
}

function HeroSection({
  props,
  preview,
}: {
  props: Record<string, unknown>;
  preview: boolean;
}) {
  const headline = asString(props.headline);
  const subheadline = asString(props.subheadline);
  const ctaLabel = asString(props.ctaLabel);
  const ctaUrl = asString(props.ctaUrl, "#");
  const imageUrl = asString(props.imageUrl);
  const alignment = asString(props.alignment, "center");

  return (
    <div
      className={cn(
        "flex flex-col gap-8 lg:flex-row lg:items-center",
        alignment === "center" && "lg:flex-col",
        alignmentClass(alignment),
      )}
    >
      <div className={cn("flex flex-1 flex-col gap-4", alignmentClass(alignment))}>
        {headline ? (
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {headline}
          </h1>
        ) : null}
        {subheadline ? (
          <p className="max-w-2xl text-lg text-muted-foreground">{subheadline}</p>
        ) : null}
        {ctaLabel ? (
          <div className="pt-2">
            <PrimaryButton href={ctaUrl} label={ctaLabel} preview={preview} />
          </div>
        ) : null}
      </div>
      {imageUrl ? (
        <figure className="flex-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt=""
            className="w-full rounded-2xl border border-border object-cover shadow-soft"
          />
        </figure>
      ) : null}
    </div>
  );
}

function FeaturesSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const subtitle = asString(props.subtitle);
  const items = asArray<{ title?: string; description?: string; icon?: string }>(
    props.items,
  );
  const columns = asNumber(props.columns, 3);

  return (
    <>
      <SectionHeading title={title} subtitle={subtitle} className="text-center" />
      <ul className={cn("grid gap-6", gridColsClass(columns))}>
        {items.map((item, index) => (
          <li
            key={`${item.title ?? "feature"}-${index}`}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            {item.icon ? <SectionIcon name={item.icon} /> : null}
            {item.title ? (
              <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
            ) : null}
            {item.description ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function BenefitsSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const items = asArray<{ title?: string; description?: string }>(props.items);

  return (
    <>
      {title ? (
        <h2 className="mb-8 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      <ul className="space-y-4">
        {items.map((item, index) => (
          <li
            key={`${item.title ?? "benefit"}-${index}`}
            className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-soft"
          >
            <span
              className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary"
              aria-hidden
            >
              {index + 1}
            </span>
            <div className="space-y-1">
              {item.title ? (
                <h3 className="font-semibold text-foreground">{item.title}</h3>
              ) : null}
              {item.description ? (
                <p className="text-sm text-muted-foreground">{item.description}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ImageGallerySection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const images = asArray<{ url?: string; alt?: string; caption?: string }>(
    props.images,
  );
  const columns = asNumber(props.columns, 3);

  return (
    <>
      {title ? (
        <h2 className="mb-8 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {images.length > 0 ? (
        <ul className={cn("grid gap-4", gridColsClass(columns))}>
          {images.map((image, index) =>
            image.url ? (
              <li key={`${image.url}-${index}`} className="overflow-hidden rounded-xl">
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.url}
                    alt={image.alt ?? ""}
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                  {image.caption ? (
                    <figcaption className="mt-2 text-sm text-muted-foreground">
                      {image.caption}
                    </figcaption>
                  ) : null}
                </figure>
              </li>
            ) : null,
          )}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No images yet.</p>
      )}
    </>
  );
}

function VideoSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const videoUrl = asString(props.videoUrl);
  const posterUrl = asString(props.posterUrl);
  const autoplay = asBoolean(props.autoplay);
  const embedUrl = videoEmbedUrl(videoUrl);
  const isDirectFile = Boolean(videoUrl && !embedUrl?.includes("embed"));

  return (
    <>
      {title ? (
        <h2 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {videoUrl ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          {isDirectFile ? (
            <video
              className="aspect-video w-full bg-black"
              controls
              playsInline
              poster={posterUrl || undefined}
              autoPlay={autoplay}
              muted={autoplay}
            >
              <source src={videoUrl} />
              <track kind="captions" />
            </video>
          ) : embedUrl ? (
            <iframe
              src={embedUrl}
              title={title || "Video"}
              className="aspect-video w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Add a video URL to display content.</p>
      )}
    </>
  );
}

function TestimonialsSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const items = asArray<{
    name?: string;
    quote?: string;
    rating?: number;
    avatarUrl?: string;
  }>(props.items);

  return (
    <>
      {title ? (
        <h2 className="mb-8 text-center text-2xl font-bold text-foreground sm:text-3xl">
          {title}
        </h2>
      ) : null}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li
            key={`${item.name ?? "testimonial"}-${index}`}
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            {item.quote ? (
              <blockquote className="text-sm leading-relaxed text-foreground">
                <p>&ldquo;{item.quote}&rdquo;</p>
              </blockquote>
            ) : null}
            <footer className="mt-auto flex items-center gap-3">
              {item.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.avatarUrl}
                  alt=""
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <span
                  className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground"
                  aria-hidden
                >
                  {(item.name ?? "?").charAt(0).toUpperCase()}
                </span>
              )}
              <div>
                {item.name ? (
                  <cite className="not-italic font-semibold text-foreground">
                    {item.name}
                  </cite>
                ) : null}
                {item.rating ? (
                  <div
                    className="mt-0.5 flex gap-0.5"
                    role="img"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className={cn(
                          "size-3.5",
                          starIndex < item.rating!
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/40",
                        )}
                        aria-hidden
                      />
                    ))}
                  </div>
                ) : null}
              </div>
            </footer>
          </li>
        ))}
      </ul>
    </>
  );
}

function BeforeAfterSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const beforeImage = asString(props.beforeImage);
  const afterImage = asString(props.afterImage);
  const beforeLabel = asString(props.beforeLabel, "Before");
  const afterLabel = asString(props.afterLabel, "After");

  return (
    <>
      {title ? (
        <h2 className="mb-8 text-center text-2xl font-bold text-foreground sm:text-3xl">
          {title}
        </h2>
      ) : null}
      <div className="grid gap-6 sm:grid-cols-2">
        {[beforeImage, afterImage].map((src, index) => {
          const label = index === 0 ? beforeLabel : afterLabel;
          return (
            <figure key={label} className="overflow-hidden rounded-2xl border border-border">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={label} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-muted text-sm text-muted-foreground">
                  {label}
                </div>
              )}
              <figcaption className="bg-card px-4 py-2 text-center text-sm font-medium text-foreground">
                {label}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </>
  );
}

function FaqSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const items = asArray<{ question?: string; answer?: string }>(props.items);

  return (
    <>
      {title ? (
        <h2 className="mb-8 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      <div className="space-y-3">
        {items.map((item, index) => (
          <details
            key={`${item.question ?? "faq"}-${index}`}
            className="group rounded-xl border border-border bg-card shadow-soft"
          >
            <summary className="cursor-pointer list-none px-5 py-4 font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-4">
                {item.question}
                <span
                  className="text-muted-foreground transition-transform group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </span>
            </summary>
            {item.answer ? (
              <div className="border-t border-border px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </div>
            ) : null}
          </details>
        ))}
      </div>
    </>
  );
}

function PricingSection({
  props,
  preview,
}: {
  props: Record<string, unknown>;
  preview: boolean;
}) {
  const title = asString(props.title);
  const plans = asArray<{
    name?: string;
    price?: string;
    features?: string[];
    ctaLabel?: string;
    ctaUrl?: string;
    highlighted?: boolean;
  }>(props.plans);

  return (
    <>
      {title ? (
        <h2 className="mb-8 text-center text-2xl font-bold text-foreground sm:text-3xl">
          {title}
        </h2>
      ) : null}
      <ul className="grid gap-6 lg:grid-cols-2">
        {plans.map((plan, index) => (
          <li
            key={`${plan.name ?? "plan"}-${index}`}
            className={cn(
              "flex flex-col rounded-2xl border bg-card p-6 shadow-soft",
              plan.highlighted
                ? "border-primary ring-2 ring-primary/20"
                : "border-border",
            )}
          >
            {plan.name ? (
              <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
            ) : null}
            {plan.price ? (
              <p className="mt-2 text-3xl font-bold text-foreground">{plan.price}</p>
            ) : null}
            {plan.features?.length ? (
              <ul className="my-6 flex-1 space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature, featureIndex) => (
                  <li key={`${feature}-${featureIndex}`} className="flex gap-2">
                    <span className="text-primary" aria-hidden>
                      ✓
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            ) : null}
            {plan.ctaLabel ? (
              <PrimaryButton
                href={asString(plan.ctaUrl, "#")}
                label={plan.ctaLabel}
                preview={preview}
                className="w-full"
              />
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function CountdownSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const endDate = asString(props.endDate);
  const showDays = asBoolean(props.showDays, true);

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      {title ? (
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {endDate ? (
        <CountdownClient endDate={endDate} showDays={showDays} />
      ) : (
        <p className="text-sm text-muted-foreground">Set an end date for the countdown.</p>
      )}
    </div>
  );
}

function OfferSection({
  props,
  preview,
}: {
  props: Record<string, unknown>;
  preview: boolean;
}) {
  const title = asString(props.title);
  const description = asString(props.description);
  const discountLabel = asString(props.discountLabel);
  const ctaLabel = asString(props.ctaLabel);
  const ctaUrl = asString(props.ctaUrl, "#");

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-8 text-center">
      {discountLabel ? (
        <span className="rounded-full bg-primary px-4 py-1 text-sm font-bold text-primary-foreground">
          {discountLabel}
        </span>
      ) : null}
      {title ? (
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {description ? (
        <p className="max-w-xl text-muted-foreground">{description}</p>
      ) : null}
      {ctaLabel ? (
        <PrimaryButton href={ctaUrl} label={ctaLabel} preview={preview} />
      ) : null}
    </div>
  );
}

function ProductInformationSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const description = asString(props.description);
  const price = asString(props.price);
  const imageUrl = asString(props.imageUrl);

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
      {imageUrl ? (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title || "Product"}
            className="w-full rounded-2xl border border-border object-cover shadow-soft"
          />
        </figure>
      ) : null}
      <div className="space-y-4">
        {title ? (
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
        ) : null}
        {price ? (
          <p className="text-2xl font-bold text-primary">{price}</p>
        ) : null}
        {description ? (
          <p className="leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
    </div>
  );
}

function ProductVariantsSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const variants = asArray<{ label?: string; value?: string }>(props.variants);

  return (
    <fieldset className="space-y-4">
      {title ? (
        <legend className="text-lg font-semibold text-foreground">{title}</legend>
      ) : null}
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label={title || "Variants"}>
        {variants.map((variant, index) => (
          <label
            key={`${variant.value ?? variant.label ?? "variant"}-${index}`}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-soft has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/20"
          >
            <input
              type="radio"
              name={`variants-${title}`}
              value={variant.value ?? String(index)}
              defaultChecked={index === 0}
              className="size-4 accent-primary"
            />
            {variant.label ?? variant.value}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TrustBadgesSection({ props }: { props: Record<string, unknown> }) {
  const badges = asArray<{ label?: string; icon?: string }>(props.badges);

  return (
    <ul className="flex flex-wrap justify-center gap-4 sm:gap-6">
      {badges.map((badge, index) => (
        <li
          key={`${badge.label ?? "badge"}-${index}`}
          className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground shadow-soft"
        >
          {badge.icon ? <SectionIcon name={badge.icon} className="size-5" /> : null}
          {badge.label}
        </li>
      ))}
    </ul>
  );
}

function GuaranteeSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const description = asString(props.description);
  const icon = asString(props.icon, "badge-check");

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center shadow-soft sm:flex-row sm:text-start">
      <SectionIcon name={icon} className="size-10 text-primary" />
      <div className="space-y-2">
        {title ? <h2 className="text-xl font-bold text-foreground">{title}</h2> : null}
        {description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
    </div>
  );
}

function StatisticsSection({ props }: { props: Record<string, unknown> }) {
  const items = asArray<{ value?: string; label?: string }>(props.items);

  return (
    <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <div
          key={`${item.label ?? "stat"}-${index}`}
          className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft"
        >
          {item.value ? (
            <dt className="text-3xl font-bold text-primary">{item.value}</dt>
          ) : null}
          {item.label ? (
            <dd className="mt-1 text-sm font-medium text-muted-foreground">{item.label}</dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

function ComparisonTableSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const headers = asArray<string>(props.headers);
  const rows = asArray<string[]>(props.rows);

  return (
    <>
      {title ? (
        <h2 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          {headers.length > 0 ? (
            <thead>
              <tr className="border-b border-border bg-muted/50">
                {headers.map((header, index) => (
                  <th
                    key={`${header}-${index}`}
                    scope="col"
                    className="px-4 py-3 text-start font-semibold text-foreground"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={`row-${rowIndex}`} className="border-b border-border last:border-0">
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <th
                      key={`${cell}-${cellIndex}`}
                      scope="row"
                      className="px-4 py-3 text-start font-medium text-foreground"
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={`${cell}-${cellIndex}`}
                      className="px-4 py-3 text-muted-foreground"
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function CtaSection({
  props,
  preview,
}: {
  props: Record<string, unknown>;
  preview: boolean;
}) {
  const headline = asString(props.headline);
  const subheadline = asString(props.subheadline);
  const ctaLabel = asString(props.ctaLabel);
  const ctaUrl = asString(props.ctaUrl, "#");

  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft sm:p-12">
      {headline ? (
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{headline}</h2>
      ) : null}
      {subheadline ? (
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{subheadline}</p>
      ) : null}
      {ctaLabel ? (
        <div className="mt-6">
          <PrimaryButton href={ctaUrl} label={ctaLabel} preview={preview} />
        </div>
      ) : null}
    </div>
  );
}

function NewsletterSection({ props, preview }: { props: Record<string, unknown>; preview: boolean }) {
  const title = asString(props.title);
  const description = asString(props.description);
  const buttonLabel = asString(props.buttonLabel, "Subscribe");
  const placeholder = asString(props.placeholder, "your@email.com");

  return (
    <div className="mx-auto max-w-xl text-center">
      {title ? (
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {description ? (
        <p className="mt-2 text-muted-foreground">{description}</p>
      ) : null}
      <form
        className="mt-6 flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
        }}
        noValidate={preview}
      >
        <label htmlFor={`newsletter-email-${title}`} className="sr-only">
          Email
        </label>
        <input
          id={`newsletter-email-${title}`}
          type="email"
          name="email"
          placeholder={placeholder}
          autoComplete="email"
          disabled={preview}
          className="h-11 flex-1 rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          disabled={preview}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-soft transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {buttonLabel}
        </button>
      </form>
    </div>
  );
}

function ContactSection({ props, preview }: { props: Record<string, unknown>; preview: boolean }) {
  const title = asString(props.title);
  const email = asString(props.email);
  const phone = asString(props.phone);
  const address = asString(props.address);
  const showForm = asBoolean(props.showForm, true);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        {title ? (
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
        ) : null}
        <address className="space-y-2 not-italic text-sm text-muted-foreground">
          {email ? (
            <p>
              <span className="font-medium text-foreground">Email: </span>
              <a href={`mailto:${email}`} className="hover:text-primary">
                {email}
              </a>
            </p>
          ) : null}
          {phone ? (
            <p>
              <span className="font-medium text-foreground">Phone: </span>
              <a href={`tel:${phone}`} className="hover:text-primary" dir="ltr">
                {phone}
              </a>
            </p>
          ) : null}
          {address ? (
            <p>
              <span className="font-medium text-foreground">Address: </span>
              {address}
            </p>
          ) : null}
        </address>
      </div>
      {showForm ? (
        <form
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft"
          onSubmit={(event) => event.preventDefault()}
          noValidate={preview}
        >
          <div className="space-y-2">
            <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              disabled={preview}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              disabled={preview}
              className="h-11 w-full rounded-xl border border-border bg-background px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              disabled={preview}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          <button
            type="submit"
            disabled={preview}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-soft disabled:cursor-not-allowed disabled:opacity-60"
          >
            Send message
          </button>
        </form>
      ) : null}
    </div>
  );
}

function MapSection({ props }: { props: Record<string, unknown> }) {
  const title = asString(props.title);
  const embedUrl = asString(props.embedUrl);
  const height = asString(props.height, "400px");

  return (
    <>
      {title ? (
        <h2 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {embedUrl ? (
        <iframe
          src={embedUrl}
          title={title || "Map"}
          className="w-full rounded-2xl border border-border"
          style={{ height }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div
          className="flex items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 text-sm text-muted-foreground"
          style={{ height }}
        >
          Add a map embed URL
        </div>
      )}
    </>
  );
}

function SocialFeedSection({
  props,
  platform,
}: {
  props: Record<string, unknown>;
  platform: "instagram" | "tiktok";
}) {
  const title = asString(props.title);
  const profileUrl = asString(props.profileUrl);
  const embedHtml = asString(props.embedHtml);

  return (
    <>
      {title ? (
        <h2 className="mb-6 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
      ) : null}
      {embedHtml ? (
        <div
          className="overflow-hidden rounded-2xl border border-border"
          dangerouslySetInnerHTML={{ __html: sanitizeCustomHtml(embedHtml) }}
        />
      ) : profileUrl ? (
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:opacity-90"
        >
          View on {platform === "instagram" ? "Instagram" : "TikTok"}
        </a>
      ) : (
        <p className="text-sm text-muted-foreground">
          Add a profile URL or embed code for your {platform} feed.
        </p>
      )}
    </>
  );
}

function WhatsappButtonSection({
  props,
  preview,
}: {
  props: Record<string, unknown>;
  preview: boolean;
}) {
  const phone = asString(props.phone);
  const message = asString(props.message);
  const label = asString(props.label, "Chat on WhatsApp");
  const href = phone ? whatsappHref(phone, message) : "#";

  if (preview || !phone) {
    return (
      <div className="flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-soft">
          {label}
        </span>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-soft transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
      >
        {label}
      </a>
    </div>
  );
}

function FooterSectionContent({ props }: { props: Record<string, unknown> }) {
  const copyright = asString(props.copyright);
  const links = asArray<{ label?: string; url?: string }>(props.links);

  return (
    <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
      {copyright ? (
        <p className="text-sm text-muted-foreground">{copyright}</p>
      ) : null}
      {links.length > 0 ? (
        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-4">
            {links.map((link, index) => (
              <li key={`${link.label ?? "link"}-${index}`}>
                <a
                  href={asString(link.url, "#")}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}

function CustomHtmlSection({ props }: { props: Record<string, unknown> }) {
  const html = asString(props.html);
  if (!html) return null;
  return (
    <div
      className="prose prose-neutral dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: sanitizeCustomHtml(html) }}
    />
  );
}

function SpacerSection({ props }: { props: Record<string, unknown> }) {
  const height = asString(props.height, "48px");
  return <div aria-hidden style={{ height }} />;
}

function DividerSection({ props }: { props: Record<string, unknown> }) {
  const style = asString(props.style, "solid");
  const color = asString(props.color, "currentColor");
  return (
    <hr
      className="border-0"
      style={{
        borderTopWidth: "1px",
        borderTopStyle: style as CSSProperties["borderTopStyle"],
        borderTopColor: color,
      }}
      aria-hidden
    />
  );
}

function SectionBlock({ section, breakpoint, preview }: SectionBlockProps) {
  const { type, props } = section;

  if (type === "footer") {
    return (
      <SectionShell section={section} breakpoint={breakpoint} as="footer">
        <FooterSectionContent props={props} />
      </SectionShell>
    );
  }

  if (type === "spacer") {
    return (
      <SectionShell
        section={section}
        breakpoint={breakpoint}
        innerClassName="max-w-none"
      >
        <SpacerSection props={props} />
      </SectionShell>
    );
  }

  if (type === "divider") {
    return (
      <SectionShell section={section} breakpoint={breakpoint}>
        <DividerSection props={props} />
      </SectionShell>
    );
  }

  let content: ReactNode;

  switch (type) {
    case "hero":
      content = <HeroSection props={props} preview={preview} />;
      break;
    case "features":
      content = <FeaturesSection props={props} />;
      break;
    case "benefits":
      content = <BenefitsSection props={props} />;
      break;
    case "image_gallery":
      content = <ImageGallerySection props={props} />;
      break;
    case "video":
      content = <VideoSection props={props} />;
      break;
    case "testimonials":
      content = <TestimonialsSection props={props} />;
      break;
    case "before_after":
      content = <BeforeAfterSection props={props} />;
      break;
    case "faq":
      content = <FaqSection props={props} />;
      break;
    case "pricing":
      content = <PricingSection props={props} preview={preview} />;
      break;
    case "countdown_timer":
      content = <CountdownSection props={props} />;
      break;
    case "offer":
      content = <OfferSection props={props} preview={preview} />;
      break;
    case "product_information":
      content = <ProductInformationSection props={props} />;
      break;
    case "product_variants":
      content = <ProductVariantsSection props={props} />;
      break;
    case "trust_badges":
      content = <TrustBadgesSection props={props} />;
      break;
    case "guarantee":
      content = <GuaranteeSection props={props} />;
      break;
    case "statistics":
      content = <StatisticsSection props={props} />;
      break;
    case "comparison_table":
      content = <ComparisonTableSection props={props} />;
      break;
    case "cta":
      content = <CtaSection props={props} preview={preview} />;
      break;
    case "newsletter":
      content = <NewsletterSection props={props} preview={preview} />;
      break;
    case "contact":
      content = <ContactSection props={props} preview={preview} />;
      break;
    case "map":
      content = <MapSection props={props} />;
      break;
    case "instagram_feed":
      content = <SocialFeedSection props={props} platform="instagram" />;
      break;
    case "tiktok_feed":
      content = <SocialFeedSection props={props} platform="tiktok" />;
      break;
    case "whatsapp_button":
      content = <WhatsappButtonSection props={props} preview={preview} />;
      break;
    case "custom_html":
      content = <CustomHtmlSection props={props} />;
      break;
    default:
      content = null;
  }

  return (
    <SectionShell section={section} breakpoint={breakpoint}>
      {content}
    </SectionShell>
  );
}

export function PublicPageRenderer({
  document,
  breakpoint = "desktop",
  preview = false,
}: PublicPageRendererProps) {
  return (
    <div
      className={cn(
        "page-renderer w-full bg-background text-foreground",
        preview && "pointer-events-none select-none",
      )}
    >
      {document.sections
        .filter((section) => {
          if (section.hidden) return false;
          const resolved = resolveSectionStyles(section.styles, breakpoint);
          return !resolved.hidden;
        })
        .map((section) => (
          <SectionBlock
            key={section.id}
            section={section}
            breakpoint={breakpoint}
            preview={preview}
          />
        ))}
    </div>
  );
}

export type { SectionStyles };
