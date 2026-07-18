import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/shared/lib/utils";

type ThemeCardProps = {
  name: string;
  description: string;
  freeLabel: string;
  activeLabel?: string;
  customizeLabel: string;
  previewLabel: string;
  isActive?: boolean;
  gradient?: string;
};

export function ThemeCard({
  name,
  description,
  freeLabel,
  activeLabel,
  customizeLabel,
  previewLabel,
  isActive = false,
  gradient = "from-primary/20 via-accent/10 to-primary/5",
}: ThemeCardProps) {
  return (
    <Card className={cn("overflow-hidden", isActive && "ring-2 ring-primary")}>
      <div className={cn("aspect-[4/3] bg-gradient-to-br", gradient)}>
        <div className="flex h-full flex-col gap-2 p-4">
          <div className="h-3 w-1/3 rounded-full bg-foreground/10" />
          <div className="mt-auto grid grid-cols-3 gap-2">
            <div className="h-16 rounded-lg bg-background/60" />
            <div className="h-16 rounded-lg bg-background/60" />
            <div className="h-16 rounded-lg bg-background/60" />
          </div>
        </div>
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{name}</CardTitle>
          <div className="flex gap-1.5">
            <Badge variant="outline">{freeLabel}</Badge>
            {isActive && activeLabel ? (
              <Badge variant="default">{activeLabel}</Badge>
            ) : null}
          </div>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardFooter className="gap-2 pt-0">
        <Button variant="default" size="sm" type="button" className="flex-1">
          {customizeLabel}
        </Button>
        <Button variant="outline" size="sm" type="button" className="flex-1">
          {previewLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
