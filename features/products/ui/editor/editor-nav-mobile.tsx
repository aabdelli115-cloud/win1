"use client";

import { useTranslations } from "next-intl";
import { EDITOR_SECTIONS } from "@/features/products/lib/constants";
import type { EditorSection } from "@/features/products/lib/types";
import { cn } from "@/shared/lib/utils";

type EditorNavMobileProps = {
  active: EditorSection;
  onSelect: (section: EditorSection) => void;
};

export function EditorNavMobile({ active, onSelect }: EditorNavMobileProps) {
  const t = useTranslations("products");

  return (
    <nav
      aria-label={t("editor.navLabel")}
      className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
    >
      {EDITOR_SECTIONS.map((section, index) => {
        const isActive = active === section;
        return (
          <button
            key={section}
            type="button"
            onClick={() => {
              onSelect(section);
              document
                .getElementById(section)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={cn(
              "shrink-0 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
              isActive
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border/60 text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="me-1.5 opacity-60">{index + 1}</span>
            {t(`editor.sections.${section}`)}
          </button>
        );
      })}
    </nav>
  );
}
