import { Cairo, Plus_Jakarta_Sans } from "next/font/google";

/**
 * English UI font (Loew target).
 * Replace with localFont + public/fonts/loew/*.woff2 when Loew files are licensed.
 */
export const fontLoew = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-loew",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const fontArabic = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

/** @deprecated Use fontLoew */
export const fontSans = fontLoew;
