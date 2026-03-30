import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" &&
          "bg-brand-500 text-white shadow-soft hover:bg-brand-600",
        variant === "secondary" &&
          "border border-surface-border bg-white text-surface-strong hover:bg-surface-muted",
        variant === "ghost" &&
          "bg-transparent text-slate-600 hover:bg-surface-muted hover:text-surface-strong",
        variant === "danger" &&
          "bg-rose-500 text-white hover:bg-rose-600",
        className
      )}
      {...props}
    />
  )
);

Button.displayName = "Button";
