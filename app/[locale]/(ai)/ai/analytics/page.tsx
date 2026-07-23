import type { Metadata } from "next";
import { AiAnalytics } from "@/features/ai-analytics";

export const metadata: Metadata = { title: "AI Analytics" };

export default function AiAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor requests, model usage, reliability, and latency across providers.
        </p>
      </div>
      <AiAnalytics />
    </div>
  );
}
