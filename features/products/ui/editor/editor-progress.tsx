"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { EDITOR_SECTIONS } from "@/features/products/lib/constants";
import type { SectionProgress } from "@/features/products/lib/editor-progress";
import { cn } from "@/shared/lib/utils";

type EditorProgressProps = {
  percent: number;
  sections: SectionProgress[];
};

export function EditorProgress({ percent, sections }: EditorProgressProps) {
  const t = useTranslations("products");

  return (
    <div className="winmax-card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">
            {t("editor.progressTitle")}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("editor.progressHint")}
          </p>
        </div>
        <span className="font-display text-2xl font-semibold tabular-nums text-primary">
          {percent}%
        </span>
      </div>

      <div
        className="h-2 overflow-hidden rounded-full bg-primary/10"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t("editor.progressTitle")}
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      <ul className="flex flex-wrap gap-2">
        {sections.map(({ section, complete }, index) => (
          <li key={section}>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                complete
                  ? "bg-primary/10 text-primary"
                  : "bg-muted/60 text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-4 items-center justify-center rounded-full text-[10px]",
                  complete ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                {complete ? <Check className="size-2.5" aria-hidden /> : index + 1}
              </span>
              {t(`editor.sections.${section}`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
