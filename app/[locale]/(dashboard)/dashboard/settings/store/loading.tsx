import { PageContainer } from "@/shared/ui/page-container";
import { StoreSettingsSkeleton } from "@/features/settings/store/ui/store-settings-skeleton";

export default function StoreSettingsLoading() {
  return (
    <PageContainer>
      <StoreSettingsSkeleton />
    </PageContainer>
  );
}
