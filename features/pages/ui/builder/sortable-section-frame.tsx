"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSectionId } from "@/features/pages/lib/sections/defaults";
import type { PageSection } from "@/features/pages/lib/types";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";
import { PublicPageRenderer } from "@/features/pages/ui/sections/public-page-renderer";
import { cn } from "@/shared/lib/utils";

type SortableSectionFrameProps = {
  section: PageSection;
  selected: boolean;
  onSelect: () => void;
};

export function SortableSectionFrame({
  section,
  selected,
  onSelect,
}: SortableSectionFrameProps) {
  const { breakpoint, dispatch } = usePageBuilder();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative",
        isDragging && "z-10 opacity-80",
        selected && "ring-2 ring-primary ring-inset",
        section.hidden && "opacity-50",
      )}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect();
      }}
      role="button"
      tabIndex={0}
    >
      <div className="absolute start-2 top-2 z-20 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <button
          type="button"
          className="flex size-7 cursor-grab items-center justify-center rounded-md bg-background/90 shadow-sm active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="size-7"
          onClick={(e) => {
            e.stopPropagation();
            dispatch({
              type: "DUPLICATE_SECTION",
              sectionId: section.id,
              newId: createSectionId(),
            });
          }}
        >
          <Copy className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="size-7"
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: "TOGGLE_SECTION_HIDDEN", sectionId: section.id });
          }}
        >
          {section.hidden ? (
            <EyeOff className="size-3.5" />
          ) : (
            <Eye className="size-3.5" />
          )}
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="size-7"
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: "REMOVE_SECTION", sectionId: section.id });
          }}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
      <PublicPageRenderer
        document={{ version: 1, sections: [section] }}
        breakpoint={breakpoint}
        preview
      />
    </div>
  );
}
