import { localeRedirect } from "@/shared/i18n/server-redirect";

export default async function AiIndexPage() {
  await localeRedirect("/ai/content");
}
