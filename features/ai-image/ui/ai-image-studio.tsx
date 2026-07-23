"use client";

import { useState } from "react";
import { Download, ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProviderSelect } from "@/features/ai/ui/provider-select";
import type { AiImageSize, AiProviderId } from "@/features/ai/core/types";

type ImageAsset = {
  id: string;
  url: string;
  revisedPrompt: string | null;
};

export function AiImageStudio() {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [style, setStyle] = useState("product photography");
  const [size, setSize] = useState<AiImageSize>("1024x1024");
  const [provider, setProvider] = useState<AiProviderId | "">("");
  const [images, setImages] = useState<ImageAsset[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          negativePrompt,
          style,
          size,
          quality: "standard",
          count: 1,
          provider: provider || undefined,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? body.error);
      setImages(body.images ?? []);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Image generation failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-6" aria-label="AI Image Studio">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="text-primary h-5 w-5" />
            AI Image Studio
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="ai-image-prompt">Prompt</Label>
            <Textarea
              id="ai-image-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={5}
              maxLength={4_000}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-image-style">Style</Label>
            <Input
              id="ai-image-style"
              value={style}
              onChange={(event) => setStyle(event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-image-size">Size</Label>
            <select
              id="ai-image-size"
              value={size}
              onChange={(event) => setSize(event.target.value as AiImageSize)}
              className="border-border bg-background h-10 w-full rounded-xl border px-3 text-sm"
            >
              <option value="1024x1024">Square · 1024 × 1024</option>
              <option value="1536x1024">Landscape · 1536 × 1024</option>
              <option value="1024x1536">Portrait · 1024 × 1536</option>
            </select>
          </div>
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="ai-image-negative">Avoid</Label>
            <Input
              id="ai-image-negative"
              value={negativePrompt}
              onChange={(event) => setNegativePrompt(event.target.value)}
              maxLength={2_000}
            />
          </div>
          <ProviderSelect
            value={provider}
            onChange={setProvider}
            capability="image"
            disabled={loading}
          />
          <div className="flex items-center justify-end">
            <Button
              type="button"
              onClick={() => void generate()}
              disabled={loading || prompt.trim().length < 3}
            >
              {loading ? (
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
              ) : null}
              Generate image
            </Button>
          </div>
          {error ? (
            <p role="alert" className="text-destructive text-sm lg:col-span-2">
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {images.map((image) => (
          <Card key={image.id} className="overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={image.revisedPrompt ?? prompt}
              className="aspect-square w-full object-cover"
            />
            <CardContent className="pt-4">
              <Button type="button" variant="outline" size="sm" asChild>
                <a
                  href={image.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="me-2 h-4 w-4" />
                  Download
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
