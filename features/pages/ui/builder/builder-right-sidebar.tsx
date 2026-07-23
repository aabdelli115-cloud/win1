"use client";

import { useTranslations } from "next-intl";
import { Bookmark } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveSectionToLibraryAction } from "@/features/pages/actions/library-actions";
import { SectionPropertyEditor } from "@/features/pages/ui/sections/section-property-editor";
import { SeoPanel } from "@/features/pages/ui/seo/seo-panel";
import { usePageBuilder } from "@/features/pages/ui/builder/page-builder";

export function BuilderRightSidebar() {
  const t = useTranslations("pages");
  const {
    state,
    breakpoint,
    selectedSectionId,
    dispatch,
  } = usePageBuilder();

  const selectedSection = state.document.sections.find(
    (s) => s.id === selectedSectionId,
  );

  async function saveSection() {
    if (!selectedSection) return;
    const name = window.prompt(t("builder.saveSectionPrompt"));
    if (!name?.trim()) return;
    const result = await saveSectionToLibraryAction({
      name: name.trim(),
      section: selectedSection,
    });
    if (result.success) {
      toast.success(t("toast.sectionSaved"));
    } else {
      toast.error(t("errors.unknown"));
    }
  }

  return (
    <aside className="flex w-80 shrink-0 flex-col border-s border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">
          {selectedSection
            ? t("builder.properties")
            : t("builder.pageSettings")}
        </h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {selectedSection ? (
          <div className="space-y-4">
            <SectionPropertyEditor
              section={selectedSection}
              breakpoint={breakpoint}
              onPropsChange={(props) =>
                dispatch({
                  type: "UPDATE_SECTION_PROPS",
                  sectionId: selectedSection.id,
                  props,
                })
              }
              onStylesChange={(styles) =>
                dispatch({
                  type: "UPDATE_SECTION_STYLES",
                  sectionId: selectedSection.id,
                  breakpoint,
                  styles,
                })
              }
            />
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={saveSection}
            >
              <Bookmark className="size-4" />
              {t("builder.saveAsReusable")}
            </Button>
          </div>
        ) : (
          <SeoPanel
            seo={state.seo}
            slug={state.slug}
            onSeoChange={(seo) => dispatch({ type: "SET_SEO", seo })}
            onSlugChange={(slug) => dispatch({ type: "SET_SLUG", slug })}
          />
        )}
      </div>
    </aside>
  );
}
