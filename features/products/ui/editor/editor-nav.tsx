"use client";

import { useTranslations } from "next-intl";
import {
  Boxes,
  Globe2,
  ImageIcon,
  Info,
  PackageCheck,
  Tags,
  Wallet,
} from "lucide-react";
import { EDITOR_SECTIONS } from "@/features/products/lib/constants";
import type { SectionProgress } from "@/features/products/lib/editor-progress";
import type { EditorSection } from "@/features/products/lib/types";
import { cn } from "@/shared/lib/utils";

const ICONS: Record<EditorSection, typeof Info> = {
  basic: Info,
  images: ImageIcon,
  pricing: Wallet,
  inventory: PackageCheck,
  variants: Boxes,
  seo: Globe2,
  publishing: Tags,
};

type EditorNavProps = {
  active: EditorSection;
  onSelect: (section: EditorSection) => void;
  sections?: SectionProgress[];
};

export function EditorNav({ active, onSelect, sections }: EditorNavProps) {
  const t = useTranslations("products");

  return (
    <nav
      aria-label={t("editor.navLabel")}
      className="sticky top-24 space-y-1 rounded-2xl border border-border/60 bg-card p-2 shadow-soft"
    >
      {EDITOR_SECTIONS.map((section, index) => {
        const Icon = ICONS[section];
        const isActive = active === section;
        const complete = sections?.find((s) => s.section === section)?.complete;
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
              "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition-colors",
              isActive
                ? "bg-primary/12 text-primary"
                : complete
                  ? "text-foreground hover:bg-muted/60"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "flex size-7 items-center justify-center rounded-lg text-xs font-semibold",
                isActive
                  ? "bg-primary/20 text-primary"
                  : complete
                    ? "bg-primary/10 text-primary"
                    : "bg-muted/80",
              )}
            >
              {index + 1}
            </span>
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="truncate font-medium">
              {t(`editor.sections.${section}`)}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
