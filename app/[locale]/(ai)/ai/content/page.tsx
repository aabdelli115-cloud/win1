import type { Metadata } from "next";
import { AiContentStudio } from "@/features/ai-content";

export const metadata: Metadata = { title: "AI Content Studio" };

export default function AiContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI Content Studio</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Generate and save ecommerce content with your preferred AI provider.
        </p>
      </div>
      <AiContentStudio />
    </div>
  );
}
