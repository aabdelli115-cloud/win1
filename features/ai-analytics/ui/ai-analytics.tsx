"use client";

import { useEffect, useState } from "react";
import { Activity, Clock, Coins, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AiAnalyticsSnapshot } from "../server/analytics-service";

export function AiAnalytics() {
  const [snapshot, setSnapshot] = useState<AiAnalyticsSnapshot | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ai/analytics", { signal: controller.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.message ?? body.error);
        setSnapshot(body);
      })
      .catch((cause) => {
        if (cause instanceof DOMException && cause.name === "AbortError")
          return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Analytics could not be loaded.",
        );
      });
    return () => controller.abort();
  }, []);

  if (error) {
    return (
      <p role="alert" className="text-destructive text-sm">
        {error}
      </p>
    );
  }
  if (!snapshot) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
      </div>
    );
  }

  const maxDaily = Math.max(...snapshot.daily.map((day) => day.requests), 1);
  return (
    <section className="space-y-6" aria-label="AI Analytics">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Requests"
          value={snapshot.totals.requests.toLocaleString()}
          icon={Activity}
        />
        <MetricCard
          title="Tokens"
          value={(
            snapshot.totals.inputTokens + snapshot.totals.outputTokens
          ).toLocaleString()}
          icon={Coins}
        />
        <MetricCard
          title="Average latency"
          value={`${snapshot.totals.averageLatencyMs.toLocaleString()} ms`}
          icon={Clock}
        />
        <MetricCard
          title="Success rate"
          value={`${percentage(snapshot.totals.successful, snapshot.totals.requests)}%`}
          icon={Activity}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily requests</CardTitle>
          </CardHeader>
          <CardContent className="flex h-56 items-end gap-1">
            {snapshot.daily.length === 0 ? (
              <p className="text-muted-foreground self-center text-sm">
                No AI usage in this period.
              </p>
            ) : (
              snapshot.daily.map((day) => (
                <div
                  key={day.date}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2"
                >
                  <div
                    className="bg-primary w-full rounded-t"
                    style={{
                      height: `${Math.max(4, (day.requests / maxDaily) * 180)}px`,
                    }}
                    title={`${day.date}: ${day.requests} requests`}
                  />
                  <span className="text-muted-foreground hidden text-[10px] sm:block">
                    {day.date.slice(5)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage by provider</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {snapshot.byProvider.map((provider) => (
              <div key={provider.provider} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="capitalize">{provider.provider}</span>
                  <span className="text-muted-foreground">
                    {provider.requests}
                  </span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{
                      width: `${percentage(provider.requests, snapshot.totals.requests)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function MetricCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: typeof Activity;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between pt-6">
        <div>
          <p className="text-muted-foreground text-sm">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <Icon className="text-primary h-5 w-5" />
      </CardContent>
    </Card>
  );
}

function percentage(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}
