import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/infrastructure/supabase/database.types";
import { getPublicStoreTheme } from "@/features/theme/lib/queries";
import {
  googleFontsUrl,
  resolveColorMode,
  themeConfigToStyleBlock,
} from "@/features/theme/lib/css-variables";
import type { ThemeConfig } from "@/features/theme/lib/types";

type Supabase = SupabaseClient<Database>;

export type StorefrontThemeContext = {
  config: ThemeConfig;
  styleBlock: string;
  googleFontsUrl: string;
};

export async function loadStorefrontTheme(
  supabase: Supabase,
  storeId: string,
  options?: { rtl?: boolean; storeName?: string },
): Promise<StorefrontThemeContext | null> {
  const theme = await getPublicStoreTheme(supabase, storeId);
  if (!theme) return null;

  const mode = resolveColorMode(theme.config);
  const styleBlock = themeConfigToStyleBlock(theme.config, {
    colorMode: mode,
    storeName: options?.storeName,
  });

  return {
    config: theme.config,
    styleBlock,
    googleFontsUrl: googleFontsUrl(theme.config, options?.rtl),
  };
}
