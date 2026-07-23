"use client";

import { FormEvent, useState } from "react";
import { Bot, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProviderSelect } from "@/features/ai/ui/provider-select";
import type { AiProviderId } from "@/features/ai/core/types";
import { cn } from "@/shared/lib/utils";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export function AiAssistant() {
  const [conversationId, setConversationId] = useState<string>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [provider, setProvider] = useState<AiProviderId | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function send(event: FormEvent) {
    event.preventDefault();
    const content = message.trim();
    if (!content || loading) return;

    setMessages((current) => [...current, { role: "user", content }]);
    setMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: content,
          provider: provider || undefined,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? body.error);
      setConversationId(body.conversationId);
      setMessages((current) => [...current, body.message]);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Assistant request failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="flex min-h-[36rem] flex-col" aria-label="AI Assistant">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Bot className="text-primary h-5 w-5" />
          AI Assistant
        </CardTitle>
        <ProviderSelect
          value={provider}
          onChange={setProvider}
          capability="assistant"
          disabled={loading || Boolean(conversationId)}
        />
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        <div className="flex-1 space-y-3 overflow-y-auto" aria-live="polite">
          {messages.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Ask for ecommerce strategy, merchandising, operations, or writing
              help.
            </p>
          ) : null}
          {messages.map((item, index) => (
            <div
              key={`${item.role}-${index}`}
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap",
                item.role === "user"
                  ? "bg-primary text-primary-foreground ms-auto"
                  : "bg-muted text-foreground",
              )}
            >
              {item.content}
            </div>
          ))}
          {loading ? (
            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking…
            </div>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        ) : null}
        <form onSubmit={send} className="flex gap-2">
          <Input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Ask WinMax AI…"
            maxLength={10_000}
            aria-label="Assistant message"
          />
          <Button
            type="submit"
            size="icon"
            disabled={loading || !message.trim()}
          >
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
