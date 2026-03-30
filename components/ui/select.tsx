import { SelectHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "w-full rounded-2xl border border-surface-border bg-white px-4 py-3 text-sm text-surface-strong outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100",
      className
    )}
    {...props}
  />
));

Select.displayName = "Select";
