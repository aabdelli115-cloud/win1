import { localeRedirect } from "@/shared/i18n/server-redirect";

export default async function ThemesRedirectPage() {
  await localeRedirect("/dashboard/theme");
}
