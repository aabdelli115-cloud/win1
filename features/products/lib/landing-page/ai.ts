/**
 * Landing Page AI — architecture stubs only.
 * Future: generator, copywriting, sections, image optimization.
 */

export type LandingPageAiFeatureId =
  | "landing-generator"
  | "landing-copywriting"
  | "landing-sections"
  | "landing-image-optimization";

export type LandingPageAiFeature = {
  id: LandingPageAiFeatureId;
  enabled: boolean;
};

export const LANDING_PAGE_AI_FEATURES: LandingPageAiFeature[] = [
  { id: "landing-generator", enabled: false },
  { id: "landing-copywriting", enabled: false },
  { id: "landing-sections", enabled: false },
  { id: "landing-image-optimization", enabled: false },
];
