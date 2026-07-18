import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type PageContainerProps = {
  children: ReactNode;
  className?: string;
};

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1400px] space-y-8 p-5 sm:p-8 lg:p-10",
        className,
      )}
    >
      {children}
    </div>
  );
}
