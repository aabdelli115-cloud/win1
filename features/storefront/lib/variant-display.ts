import type { VariantOptionName } from "@/features/products/lib/types";

const COLOR_EMOJI: Record<string, string> = {
  white: "\u26AA",
  black: "\u26AB",
  beige: "\uD83D\uDFE4",
  brown: "\uD83D\uDFE4",
  red: "\uD83D\uDD34",
  blue: "\uD83D\uDD35",
  green: "\uD83D\uDFE2",
  yellow: "\uD83D\uDFE1",
  pink: "\uD83C\uDFA7",
  gray: "\u26AA",
  grey: "\u26AA",
  navy: "\uD83D\uDD35",
  gold: "\uD83C\uDFC6",
};

export function colorEmoji(value: string): string | null {
  const key = value.trim().toLowerCase();
  return COLOR_EMOJI[key] ?? null;
}

export function isColorOption(name: VariantOptionName): boolean {
  return name === "color";
}

export function isSizeOption(name: VariantOptionName): boolean {
  return name === "size";
}
