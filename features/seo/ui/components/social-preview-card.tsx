"use client";

type SocialPreviewCardProps = {
  platform: "facebook" | "twitter" | "linkedin" | "whatsapp" | "telegram";
  title: string;
  description: string;
  imageUrl?: string;
  url: string;
  label: string;
};

const platformStyles: Record<SocialPreviewCardProps["platform"], string> = {
  facebook: "border-blue-200 bg-blue-50/50",
  twitter: "border-sky-200 bg-sky-50/50",
  linkedin: "border-blue-300 bg-blue-50/30",
  whatsapp: "border-green-200 bg-green-50/50",
  telegram: "border-cyan-200 bg-cyan-50/50",
};

export function SocialPreviewCard({
  platform,
  title,
  description,
  imageUrl,
  url,
  label,
}: SocialPreviewCardProps) {
  return (
    <div className={`rounded-xl border p-4 ${platformStyles[platform]}`}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      {imageUrl ? (
        <div
          className="mb-3 aspect-[1.91/1] overflow-hidden rounded-lg bg-muted"
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          role="img"
          aria-label={title}
        />
      ) : (
        <div className="mb-3 flex aspect-[1.91/1] items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
          No image
        </div>
      )}
      <p className="truncate text-xs text-muted-foreground" dir="ltr">
        {url}
      </p>
      <p className="mt-1 line-clamp-1 font-semibold text-foreground">{title}</p>
      <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
