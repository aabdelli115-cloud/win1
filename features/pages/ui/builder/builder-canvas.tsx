"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { DEVICE_BREAKPOINTS } from "@/features/pages/lib/constants";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";
import { SortableSectionFrame } from "@/features/pages/ui/builder/sortable-section-frame";
import { cn } from "@/shared/lib/utils";

export function BuilderCanvas() {
  const t = useTranslations("pages");
  const {
    state,
    breakpoint,
    selectedSectionId,
    setSelectedSectionId,
    dispatch,
  } = usePageBuilder();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const sections = state.document.sections;
    const fromIndex = sections.findIndex((s) => s.id === active.id);
    const toIndex = sections.findIndex((s) => s.id === over.id);
    if (fromIndex < 0 || toIndex < 0) return;

    dispatch({ type: "MOVE_SECTION", sectionId: String(active.id), toIndex });
  }

  const width = DEVICE_BREAKPOINTS[breakpoint];

  return (
    <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-muted/30">
      <div className="flex flex-1 items-start justify-center overflow-auto p-6">
        <div
          className={cn(
            "min-h-[640px] w-full bg-background shadow-lg transition-[max-width] duration-300",
            breakpoint !== "desktop" && "rounded-xl border border-border",
          )}
          style={{ maxWidth: width }}
        >
          {state.document.sections.length === 0 ? (
            <div className="flex min-h-[400px] items-center justify-center p-8 text-center text-muted-foreground">
              {t("builder.emptyCanvas")}
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={onDragEnd}
            >
              <SortableContext
                items={state.document.sections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {state.document.sections.map((section) => (
                  <SortableSectionFrame
                    key={section.id}
                    section={section}
                    selected={selectedSectionId === section.id}
                    onSelect={() => setSelectedSectionId(section.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
    </main>
  );
}
