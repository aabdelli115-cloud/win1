import type { Locale } from "@/shared/i18n/config";
import { getWilayaLabel } from "@/features/orders/lib/wilaya-labels";

/** Major communes per wilaya (extend over time). Falls back to wilaya name. */
const COMMUNES: Partial<Record<string, Record<Locale, string[]>>> = {
  "16": {
    ar: [
      "\u0627\u0644\u062C\u0632\u0627\u0626\u0631 \u0627\u0644\u0645\u0631\u0643\u0632",
      "\u0628\u0627\u0628 \u0627\u0644\u0648\u0627\u062F",
      "\u0627\u0644\u062D\u0631\u0627\u062D",
      "\u0628\u0644\u064A\u0644\u0629",
      "\u0628\u0648\u0632\u0631\u0639\u0629",
      "\u0627\u0644\u062F\u0631\u0627\u0631\u064A\u0629",
      "\u0627\u0644\u0645\u062D\u0645\u062F\u064A\u0629",
      "\u0643\u0648\u0628\u064A",
      "\u0628\u0631\u0627\u0643\u064A",
      "\u0627\u0644\u0628\u064A\u0631",
      "\u0627\u0644\u0631\u0648\u064A\u0628\u0629",
      "\u0627\u0644\u0645\u062F\u064A\u0629",
    ],
    fr: [
      "Alger Centre",
      "Bab El Oued",
      "El Harrach",
      "Baba Hassen",
      "Bouzareah",
      "Draria",
      "El Madania",
      "Kouba",
      "Baraki",
      "El Biar",
      "Rouiba",
      "El Madania",
    ],
    en: [
      "Algiers Centre",
      "Bab El Oued",
      "El Harrach",
      "Baba Hassen",
      "Bouzareah",
      "Draria",
      "El Madania",
      "Kouba",
      "Baraki",
      "El Biar",
      "Rouiba",
      "El Madania",
    ],
  },
  "31": {
    ar: [
      "\u0648\u0647\u0631\u0627\u0646 \u0627\u0644\u0645\u0631\u0643\u0632",
      "\u0633\u064A\u062F\u064A \u0627\u0644\u062C\u0645\u0627\u0639\u064A\u0629",
      "\u0628\u064A\u0631 \u0627\u0644\u062C\u064A\u0631",
      "\u0627\u0644\u0633\u0627\u0646\u064A\u0627",
      "\u0623\u0631\u0632\u064A\u0648",
      "\u0628\u0648\u062A\u0644\u064A\u0633",
    ],
    fr: ["Oran", "Sidi El Houari", "Bir El Djir", "Es Senia", "Arzew", "Boutlelis"],
    en: ["Oran", "Sidi El Houari", "Bir El Djir", "Es Senia", "Arzew", "Boutlelis"],
  },
  "25": {
    ar: [
      "\u0642\u0633\u0646\u0637\u064A\u0646\u0629 \u0627\u0644\u0645\u0631\u0643\u0632",
      "\u0627\u0644\u062E\u0631\u0648\u0628",
      "\u0627\u0644\u062D\u0645\u0627\u0645 \u0627\u0644\u062E\u0636\u0631\u0627\u0621",
      "\u0639\u064A\u0646 \u0639\u0628\u064A\u062F",
      "\u0627\u0644\u0642\u0644",
    ],
    fr: [
      "Constantine",
      "El Khroub",
      "Hamma Bouziane",
      "Ain Abid",
      "El Kantara",
    ],
    en: [
      "Constantine",
      "El Khroub",
      "Hamma Bouziane",
      "Ain Abid",
      "El Kantara",
    ],
  },
  "09": {
    ar: ["\u0627\u0644\u0628\u0644\u064A\u062F\u0629", "\u0628\u0648\u0639\u0631\u064A\u0631\u064A\u062C", "\u0628\u0648\u0641\u0627\u0631\u064A\u0643", "\u0627\u0644\u0639\u062F\u0627\u0645"],
    fr: ["Blida", "Bouarfa", "Boufarik", "El Affroun"],
    en: ["Blida", "Bouarfa", "Boufarik", "El Affroun"],
  },
  "23": {
    ar: ["\u0639\u0646\u0627\u0628\u0629", "\u0628\u0631\u0627\u062D", "\u0627\u0644\u062D\u062C\u0631", "\u0633\u0631\u062F\u0627\u0646"],
    fr: ["Annaba", "Berrahal", "El Hadjar", "Serdan"],
    en: ["Annaba", "Berrahal", "El Hadjar", "Serdan"],
  },
  "19": {
    ar: ["\u0633\u0637\u064A\u0641", "\u0639\u064A\u0646 \u0627\u0644\u0623\u0631\u0646\u0627\u062A", "\u0628\u0648\u0639\u0627\u062A\u064A", "\u0628\u0646\u064A \u0645\u0627\u0644\u064A\u0643"],
    fr: ["Setif", "Ain Arnat", "Bougaa", "Beni Maouche"],
    en: ["Setif", "Ain Arnat", "Bougaa", "Beni Maouche"],
  },
};

export function getMunicipalitiesForWilaya(
  wilayaCode: string,
  locale: Locale,
): string[] {
  const entry = COMMUNES[wilayaCode];
  if (entry?.[locale]?.length) {
    return entry[locale]!;
  }
  if (entry?.ar?.length) {
    return entry.ar;
  }
  return [getWilayaLabel(wilayaCode, locale)];
}
