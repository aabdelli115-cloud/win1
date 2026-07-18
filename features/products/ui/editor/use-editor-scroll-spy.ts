"use client";

import { useEffect, useState } from "react";
import { EDITOR_SECTIONS } from "@/features/products/lib/constants";
import type { EditorSection } from "@/features/products/lib/types";

export function useEditorScrollSpy(fallback: EditorSection = "basic") {
  const [active, setActive] = useState<EditorSection>(fallback);

  useEffect(() => {
    const sections = EDITOR_SECTIONS.map((id) => document.getElementById(id)).filter(
      Boolean,
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const top = visible[0]?.target.id as EditorSection | undefined;
        if (top && EDITOR_SECTIONS.includes(top)) {
          setActive(top);
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    for (const el of sections) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  return active;
}
