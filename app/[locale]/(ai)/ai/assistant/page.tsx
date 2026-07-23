import type { Metadata } from "next";
import { AiAssistant } from "@/features/ai-assistant";

export const metadata: Metadata = { title: "AI Assistant" };

export default function AiAssistantPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI Assistant</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Get practical ecommerce guidance in persistent, private conversations.
        </p>
      </div>
      <AiAssistant />
    </div>
  );
}
