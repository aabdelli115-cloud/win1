import type { Locale } from "@/shared/i18n/config";

const WILAYA_NAMES: Record<string, Record<Locale, string>> = {
  "01": { ar: "\u0623\u062F\u0631\u0627\u0631", fr: "Adrar", en: "Adrar" },
  "02": { ar: "\u0627\u0644\u0634\u0644\u0641", fr: "Chlef", en: "Chlef" },
  "03": { ar: "\u0627\u0644\u0623\u063A\u0648\u0627\u0637", fr: "Laghouat", en: "Laghouat" },
  "04": { ar: "\u0623\u0645 \u0627\u0644\u0628\u0648\u0627\u0642\u064A", fr: "Oum El Bouaghi", en: "Oum El Bouaghi" },
  "05": { ar: "\u0628\u0627\u062A\u0646\u0629", fr: "Batna", en: "Batna" },
  "06": { ar: "\u0628\u062C\u0627\u064A\u0629", fr: "B\u00E9ja\u00EFa", en: "Bejaia" },
  "07": { ar: "\u0628\u0633\u0643\u0631\u0629", fr: "Biskra", en: "Biskra" },
  "08": { ar: "\u0628\u0634\u0627\u0631", fr: "B\u00E9char", en: "Bechar" },
  "09": { ar: "\u0627\u0644\u0628\u0644\u064A\u062F\u0629", fr: "Blida", en: "Blida" },
  "10": { ar: "\u0627\u0644\u0628\u0648\u064A\u0631\u0629", fr: "Bouira", en: "Bouira" },
  "11": { ar: "\u062A\u0645\u0646\u0631\u0627\u0633\u062A", fr: "Tamanrasset", en: "Tamanrasset" },
  "12": { ar: "\u062A\u0628\u0633\u0629", fr: "T\u00E9bessa", en: "Tebessa" },
  "13": { ar: "\u062A\u0644\u0645\u0633\u0627\u0646", fr: "Tlemcen", en: "Tlemcen" },
  "14": { ar: "\u062A\u064A\u0627\u0631\u062A", fr: "Tiaret", en: "Tiaret" },
  "15": { ar: "\u062A\u064A\u0632\u064A \u0648\u0632\u0648", fr: "Tizi Ouzou", en: "Tizi Ouzou" },
  "16": { ar: "\u0627\u0644\u062C\u0632\u0627\u0626\u0631", fr: "Alger", en: "Algiers" },
  "17": { ar: "\u0627\u0644\u062C\u0644\u0641\u0629", fr: "Djelfa", en: "Djelfa" },
  "18": { ar: "\u062C\u064A\u062C\u0644", fr: "Jijel", en: "Jijel" },
  "19": { ar: "\u0633\u0637\u064A\u0641", fr: "S\u00E9tif", en: "Setif" },
  "20": { ar: "\u0633\u0639\u064A\u062F\u0629", fr: "Sa\u00EFda", en: "Saida" },
  "21": { ar: "\u0633\u0643\u064A\u0643\u062F\u0629", fr: "Skikda", en: "Skikda" },
  "22": { ar: "\u0633\u064A\u062F\u064A \u0628\u0644\u0639\u0628\u0627\u0633", fr: "Sidi Bel Abb\u00E8s", en: "Sidi Bel Abbes" },
  "23": { ar: "\u0639\u0646\u0627\u0628\u0629", fr: "Annaba", en: "Annaba" },
  "24": { ar: "\u0642\u0627\u0644\u0645\u0629", fr: "Guelma", en: "Guelma" },
  "25": { ar: "\u0642\u0633\u0646\u0637\u064A\u0646\u0629", fr: "Constantine", en: "Constantine" },
  "26": { ar: "\u0627\u0644\u0645\u062F\u064A\u0629", fr: "M\u00E9d\u00E9a", en: "Medea" },
  "27": { ar: "\u0645\u0633\u062A\u063A\u0627\u0646\u0645", fr: "Mostaganem", en: "Mostaganem" },
  "28": { ar: "\u0645\u0633\u064A\u0644\u0629", fr: "M'Sila", en: "M'Sila" },
  "29": { ar: "\u0645\u0639\u0633\u0643\u0631", fr: "Mascara", en: "Mascara" },
  "30": { ar: "\u0648\u0631\u0642\u0644\u0629", fr: "Ouargla", en: "Ouargla" },
  "31": { ar: "\u0648\u0647\u0631\u0627\u0646", fr: "Oran", en: "Oran" },
  "32": { ar: "\u0627\u0644\u0628\u064A\u0636", fr: "El Bayadh", en: "El Bayadh" },
  "33": { ar: "\u0625\u0644\u064A\u0632\u064A", fr: "Illizi", en: "Illizi" },
  "34": { ar: "\u0628\u0631\u062C \u0628\u0648\u0639\u0631\u064A\u0631\u064A\u062C", fr: "Bordj Bou Arreridj", en: "Bordj Bou Arreridj" },
  "35": { ar: "\u0628\u0648\u0645\u0631\u062F\u0627\u0633", fr: "Boumerd\u00E8s", en: "Boumerdes" },
  "36": { ar: "\u0627\u0644\u0637\u0627\u0631\u0641", fr: "El Tarf", en: "El Tarf" },
  "37": { ar: "\u062A\u0646\u062F\u0648\u0641", fr: "Tindouf", en: "Tindouf" },
  "38": { ar: "\u062A\u0633\u0645\u0633\u064A\u0644\u062A", fr: "Tissemsilt", en: "Tissemsilt" },
  "39": { ar: "\u0627\u0644\u0648\u0627\u062F\u064A", fr: "El Oued", en: "El Oued" },
  "40": { ar: "\u062E\u0646\u0634\u0644\u0629", fr: "Khenchela", en: "Khenchela" },
  "41": { ar: "\u0633\u0648\u0642 \u0623\u062D\u0631\u0627\u0633", fr: "Souk Ahras", en: "Souk Ahras" },
  "42": { ar: "\u062A\u0628\u0632\u0629", fr: "Tipaza", en: "Tipaza" },
  "43": { ar: "\u0645\u064A\u0644\u0629", fr: "Mila", en: "Mila" },
  "44": { ar: "\u0639\u064A\u0646 \u0627\u0644\u062F\u0641\u0644\u0649", fr: "A\u00EFn Defla", en: "Ain Defla" },
  "45": { ar: "\u0627\u0644\u0646\u0639\u0627\u0645\u0629", fr: "Na\u00E2ma", en: "Naama" },
  "46": { ar: "\u0639\u064A\u0646 \u062A\u0645\u0648\u0634\u0646\u062A", fr: "A\u00EFn T\u00E9mouchent", en: "Ain Temouchent" },
  "47": { ar: "\u063A\u0631\u062F\u0627\u0626\u0629", fr: "Gharda\u00EFa", en: "Ghardaia" },
  "48": { ar: "\u0631\u0644\u064A\u0632\u0627\u0646", fr: "Relizane", en: "Relizane" },
  "49": { ar: "\u062A\u064A\u0645\u064A\u0645\u0648\u0646", fr: "Timimoun", en: "Timimoun" },
  "50": { ar: "\u0628\u0631\u062C \u0628\u0627\u062C\u064A \u0645\u062E\u062A\u0627\u0631", fr: "Bordj Badji Mokhtar", en: "Bordj Badji Mokhtar" },
  "51": { ar: "\u0623\u0648\u0644\u0627\u062F \u062C\u0644\u0627\u0644", fr: "Ouled Djellal", en: "Ouled Djellal" },
  "52": { ar: "\u0628\u0646\u064A \u0639\u0628\u0627\u0633", fr: "B\u00E9ni Abb\u00E8s", en: "Beni Abbes" },
  "53": { ar: "\u0639\u064A\u0646 \u0635\u0627\u0644\u062D", fr: "In Salah", en: "In Salah" },
  "54": { ar: "\u0639\u064A\u0646 \u0642\u0632\u0627\u0645", fr: "In Guezzam", en: "In Guezzam" },
  "55": { ar: "\u062A\u0642\u0631\u062A", fr: "Touggourt", en: "Touggourt" },
  "56": { ar: "\u062C\u0627\u0646\u062A", fr: "Djanet", en: "Djanet" },
  "57": { ar: "\u0627\u0644\u0645\u063A\u064A\u0631", fr: "El M'Ghair", en: "El M'Ghair" },
  "58": { ar: "\u0627\u0644\u0645\u0646\u064A\u0639\u0629", fr: "El Meniaa", en: "El Meniaa" },
};

export function getWilayaLabel(code: string, locale: Locale): string {
  return WILAYA_NAMES[code]?.[locale] ?? code;
}

export function formatProvinceLabel(
  province: string | null | undefined,
  locale: Locale,
): string | null {
  if (!province?.trim()) return null;
  const trimmed = province.trim();
  if (WILAYA_NAMES[trimmed]) {
    return getWilayaLabel(trimmed, locale);
  }
  return trimmed;
}
