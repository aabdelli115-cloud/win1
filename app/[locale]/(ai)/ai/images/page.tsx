import type { Metadata } from "next";
import { AiImageStudio } from "@/features/ai-image";

export const metadata: Metadata = { title: "AI Image Studio" };

export default function AiImagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI Image Studio</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create original ecommerce imagery and store it securely in your library.
        </p>
      </div>
      <AiImageStudio />
    </div>
  );
}
