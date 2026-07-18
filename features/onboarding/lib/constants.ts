export const ONBOARDING_CATEGORIES = [
  "electronics",
  "fashion",
  "home",
  "beauty",
  "baby",
  "auto",
  "general",
  "other",
] as const;

export type OnboardingCategory = (typeof ONBOARDING_CATEGORIES)[number];

export const ONBOARDING_PERSONALITIES = [
  "simple",
  "luxury",
  "modern",
  "bold",
] as const;

export type OnboardingPersonality = (typeof ONBOARDING_PERSONALITIES)[number];

export const LOGO_PREFERENCES = ["upload_later", "ai_generate"] as const;

export type LogoPreference = (typeof LOGO_PREFERENCES)[number];

/** Onboarding flow steps (0 = welcome … 6 = success). */
export const ONBOARDING_STEPS = {
  welcome: 0,
  category: 1,
  name: 2,
  personality: 3,
  logo: 4,
  building: 5,
  success: 6,
} as const;

export type OnboardingStep =
  (typeof ONBOARDING_STEPS)[keyof typeof ONBOARDING_STEPS];

export const CATEGORY_EMOJI: Record<OnboardingCategory, string> = {
  electronics: "📱",
  fashion: "👕",
  home: "🏠",
  beauty: "💄",
  baby: "🍼",
  auto: "🚗",
  general: "🛒",
  other: "✨",
};

export const PERSONALITY_EMOJI: Record<OnboardingPersonality, string> = {
  simple: "🤍",
  luxury: "💎",
  modern: "🚀",
  bold: "🎨",
};

export const PERSONALITY_PALETTES: Record<
  OnboardingPersonality,
  { primary: string; secondary: string; accent: string; surface: string }
> = {
  simple: {
    primary: "#64748b",
    secondary: "#f8fafc",
    accent: "#94a3b8",
    surface: "#ffffff",
  },
  luxury: {
    primary: "#1c1917",
    secondary: "#fafaf9",
    accent: "#ca8a04",
    surface: "#fffbeb",
  },
  modern: {
    primary: "#2563eb",
    secondary: "#eff6ff",
    accent: "#06b6d4",
    surface: "#f0f9ff",
  },
  bold: {
    primary: "#7c3aed",
    secondary: "#faf5ff",
    accent: "#f97316",
    surface: "#fff7ed",
  },
};

export const BUILDING_TASK_KEYS = [
  "identity",
  "colors",
  "homepage",
  "productPage",
  "dashboard",
  "store",
] as const;

export type BuildingTaskKey = (typeof BUILDING_TASK_KEYS)[number];
