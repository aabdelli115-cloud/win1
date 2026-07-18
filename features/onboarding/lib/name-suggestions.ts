import type { OnboardingCategory } from "@/features/onboarding/lib/constants";

const BASE_NAMES = [
  "Smartix",
  "CasaNova",
  "Tech DZ",
  "Modern Home",
  "Store Hub",
  "Elegant Shop",
  "Nova Market",
  "Atlas Store",
  "Zen Commerce",
  "Pulse Shop",
  "Lumière",
  "Sahara Mart",
  "Orion Store",
  "Velvet Market",
  "Prime DZ",
  "Craft Hub",
  "Bloom Shop",
  "Nexus Store",
  "Apex Market",
  "Horizon DZ",
];

const CATEGORY_PREFIXES: Record<OnboardingCategory, string[]> = {
  electronics: ["Tech", "Digital", "Smart", "Electro", "Gadget"],
  fashion: ["Style", "Moda", "Chic", "Wear", "Trend"],
  home: ["Home", "Casa", "Living", "Nest", "Space"],
  beauty: ["Glow", "Beauty", "Luxe", "Pure", "Radiance"],
  baby: ["Little", "Baby", "Tiny", "Joy", "Cuddle"],
  auto: ["Auto", "Drive", "Motor", "Route", "Gear"],
  general: ["Market", "Shop", "Store", "Bazaar", "Hub"],
  other: ["Nova", "Unique", "Custom", "Prime", "Studio"],
};

const CATEGORY_SUFFIXES = ["DZ", "Hub", "Store", "Shop", "Market", "Co"];

function pickRandom<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  const result: T[] = [];

  while (result.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    result.push(pool.splice(index, 1)[0]!);
  }

  return result;
}

/** Generates local store name suggestions without an API. */
export function generateStoreNameSuggestions(
  category: OnboardingCategory | null,
  count = 6,
): string[] {
  const fromBase = pickRandom(BASE_NAMES, Math.min(3, count));
  const generated: string[] = [...fromBase];

  if (category) {
    const prefixes = CATEGORY_PREFIXES[category];
    const suffixes = pickRandom(CATEGORY_SUFFIXES, 3);

    for (const prefix of pickRandom(prefixes, 3)) {
      for (const suffix of suffixes) {
        generated.push(`${prefix} ${suffix}`);
      }
    }
  }

  return pickRandom(generated, count);
}
