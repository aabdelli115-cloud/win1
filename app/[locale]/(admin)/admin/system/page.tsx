import { getTranslations } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { PageContainer } from "@/shared/ui/page-container";
import { PageHeader } from "@/shared/ui/page-header";
import { listPlatformSettings } from "@/features/admin/lib/queries";
import { PlatformSettingsClient } from "@/features/admin/ui/platform-settings-client";

export default async function AdminSystemPage() {
  const [t, settings] = await Promise.all([
    getTranslations("admin"), listPlatformSettings(await createSupabaseServerClient()),
  ]);
  return <PageContainer>
    <PageHeader title={t("nav.system")} description={t("subtitle")} />
    <PlatformSettingsClient settings={settings} labels={{ save: t("actions.save"), empty: t("empty") }} />
  </PageContainer>;
}
