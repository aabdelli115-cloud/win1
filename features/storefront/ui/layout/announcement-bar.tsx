"use client";

import type { ThemeConfig } from "@/features/theme/lib/types";
import { Link } from "@/shared/i18n/navigation";

type AnnouncementBarProps = {
  config: ThemeConfig;
};

export function AnnouncementBar({ config }: AnnouncementBarProps) {
  if (!config.announcementBar.enabled || !config.header.showAnnouncementBar) {
    return null;
  }

  const content = (
    <span className="text-xs font-medium sm:text-sm">{config.announcementBar.text}</span>
  );

  return (
    <div
      className="flex items-center justify-center px-4 py-2.5 text-center"
      style={{
        background: "var(--theme-announcement-bg)",
        color: "var(--theme-announcement-text)",
      }}
      role="region"
      aria-label="Announcement"
    >
      {config.announcementBar.link ? (
        <Link href={config.announcementBar.link} className="hover:underline">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}
