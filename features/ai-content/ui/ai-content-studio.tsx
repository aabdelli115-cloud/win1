"use client";

import { useState } from "react";
import { Copy, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProviderSelect } from "@/features/ai/ui/provider-select";
import type { AiProviderId } from "@/features/ai/core/types";
import { CONTENT_TYPES } from "../lib/schema";

type ContentResult = {
  content: string;
  provider: string;
  model: string;
  documentId: string | null;
};

export function AiContentStudio() {
  const [contentType, setContentType] = useState<
    (typeof CONTENT_TYPES)[number]
  >("product_description");
  const [subject, setSubject] = useState("");
  const [instructions, setInstructions] = useState("");
  const [language, setLanguage] = useState("en");
  const [tone, setTone] = useState("professional");
  const [provider, setProvider] = useState<AiProviderId | "">("");
  const [result, setResult] = useState<ContentResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType,
          subject,
          instructions,
          language,
          tone,
          provider: provider || undefined,
          keywords: [],
          save: true,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? body.error);
      setResult(body);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Content generation failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className="grid gap-6 lg:grid-cols-2"
      aria-label="AI Content Studio"
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary h-5 w-5" />
            AI Content Studio
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ai-content-type">Content type</Label>
            <select
              id="ai-content-type"
              value={contentType}
              onChange={(event) =>
                setContentType(event.target.value as typeof contentType)
              }
              className="border-border bg-background h-10 w-full rounded-xl border px-3 text-sm"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-content-subject">
              Subject or source content
            </Label>
            <Textarea
              id="ai-content-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              rows={7}
              maxLength={5_000}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-content-instructions">
              Additional instructions
            </Label>
            <Textarea
              id="ai-content-instructions"
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              rows={3}
              maxLength={5_000}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              aria-label="Language"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              placeholder="Language"
            />
            <Input
              aria-label="Tone"
              value={tone}
              onChange={(event) => setTone(event.target.value)}
              placeholder="Tone"
            />
          </div>
          <ProviderSelect
            value={provider}
            onChange={setProvider}
            disabled={loading}
          />
          {error ? (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          ) : null}
          <Button
            type="button"
            onClick={() => void generate()}
            disabled={loading || subject.trim().length < 2}
          >
            {loading ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : null}
            Generate content
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Generated content</CardTitle>
          {result ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void navigator.clipboard.writeText(result.content)}
            >
              <Copy className="me-2 h-4 w-4" />
              Copy
            </Button>
          ) : null}
        </CardHeader>
        <CardContent>
          {result ? (
            <div>
              <pre className="font-sans text-sm whitespace-pre-wrap">
                {result.content}
              </pre>
              <p className="text-muted-foreground mt-4 text-xs">
                {result.provider} · {result.model}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              Generated content will appear here.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
