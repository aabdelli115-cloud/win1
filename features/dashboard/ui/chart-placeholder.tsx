import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3 } from "lucide-react";

type ChartPlaceholderProps = {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  showSkeleton?: boolean;
};

export function ChartPlaceholder({
  title,
  emptyTitle,
  emptyDescription,
  showSkeleton = true,
}: ChartPlaceholderProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {showSkeleton ? (
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-2 h-48 px-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="w-full rounded-lg"
                  style={{ height: `${30 + (i % 3) * 20}%` }}
                />
              ))}
            </div>
            <div className="flex justify-center">
              <p className="text-xs text-muted-foreground">{emptyDescription}</p>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={BarChart3}
            title={emptyTitle}
            description={emptyDescription}
            className="border-0 bg-transparent py-8"
          />
        )}
      </CardContent>
    </Card>
  );
}
