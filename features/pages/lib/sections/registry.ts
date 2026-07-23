import { SECTION_TYPES } from "@/features/pages/lib/constants";
import {
  createDefaultSection,
  SECTION_LABEL_KEYS,
} from "@/features/pages/lib/sections/defaults";
import type { SectionType } from "@/features/pages/lib/types";

export type SectionRegistryEntry = {
  type: SectionType;
  labelKey: string;
  category: "sections" | "blocks";
  create: () => ReturnType<typeof createDefaultSection>;
};

export const sectionRegistry: SectionRegistryEntry[] = SECTION_TYPES.map(
  (type) => ({
    type,
    labelKey: SECTION_LABEL_KEYS[type],
    category:
      type === "spacer" || type === "divider" || type === "custom_html"
        ? "blocks"
        : "sections",
    create: () => createDefaultSection(type),
  }),
);

export function getSectionEntry(type: SectionType): SectionRegistryEntry {
  const entry = sectionRegistry.find((s) => s.type === type);
  if (!entry) {
    return {
      type,
      labelKey: `sections.${type}`,
      category: "sections",
      create: () => createDefaultSection(type),
    };
  }
  return entry;
}

export function getSectionsByCategory(category: "sections" | "blocks") {
  return sectionRegistry.filter((s) => s.category === category);
}
