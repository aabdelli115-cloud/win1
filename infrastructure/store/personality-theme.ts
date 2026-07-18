export const STORE_PERSONALITIES = ["simple", "luxury", "modern", "bold"] as const;

export type StorePersonality = (typeof STORE_PERSONALITIES)[number];

export const PERSONALITY_THEMES: Record<StorePersonality, string> = {
  simple: "minimal",
  luxury: "luxury",
  modern: "modern",
  bold: "bold",
};

export function personalityToTheme(personality: StorePersonality): string {
  return PERSONALITY_THEMES[personality];
}
