import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AppCardProps = {
  name: string;
  description: string;
  installLabel: string;
  icon: LucideIcon;
};

export function AppCard({
  name,
  description,
  installLabel,
  icon: Icon,
}: AppCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent/15">
            <Icon className="size-5 text-accent" aria-hidden />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-base">{name}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <Button variant="outline" size="sm" type="button" className="w-full">
          {installLabel}
        </Button>
      </CardContent>
    </Card>
  );
}
