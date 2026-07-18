import type { ReactNode } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type PageToolbarProps = {
  searchPlaceholder: string;
  filterLabel: string;
  exportLabel?: string;
  action?: ReactNode;
};

export function PageToolbar({
  searchPlaceholder,
  filterLabel,
  exportLabel,
  action,
}: PageToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-muted-foreground start-3"
            aria-hidden
          />
          <Input
            placeholder={searchPlaceholder}
            className="h-10 ps-9"
            aria-label={searchPlaceholder}
            readOnly
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" type="button">
            <SlidersHorizontal className="size-4" aria-hidden />
            {filterLabel}
          </Button>
          {exportLabel ? (
            <Button variant="outline" size="sm" type="button">
              {exportLabel}
            </Button>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
