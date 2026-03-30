import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-4xl border border-surface-border bg-white/90 shadow-card backdrop-blur-sm",
        className
      )}
      {...props}
    />
  );
}
