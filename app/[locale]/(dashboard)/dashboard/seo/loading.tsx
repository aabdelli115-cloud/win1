import { PageContainer } from "@/shared/ui/page-container";
import { SeoDashboardSkeleton } from "@/features/seo/ui/seo-dashboard-skeleton";

export default function SeoLoadingPage() {
  return (
    <PageContainer>
      <SeoDashboardSkeleton />
    </PageContainer>
  );
}
