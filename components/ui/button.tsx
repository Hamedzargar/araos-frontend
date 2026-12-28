import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "default"
  | "primary"
  | "ghost"
  | "danger"
  | "outline"
  | "warning";
type ButtonSize = "default" | "sm" | "lg";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  default: "bg-zinc-900 text-white hover:bg-zinc-800",
  primary: "bg-main-600 text-white shadow-sm hover:bg-main-700 focus:ring-main-600",
  ghost: "text-zinc-700 hover:bg-zinc-100",
  danger: "border border-red-200 bg-white text-red-600 hover:bg-red-50",
  outline: "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50",
  warning: "bg-amber-400 text-amber-950 shadow-sm hover:bg-amber-500 focus:ring-amber-500",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  default: "px-4 py-2.5 text-sm",
  sm: "px-3 py-1.5 text-xs",
  lg: "px-6 py-3 text-base",
};

/** Shared button classes so `Button` and `LinkButton` never drift apart. */
export function buttonClasses(
  variant: ButtonVariant = "default",
  size: ButtonSize = "default",
  className?: string
) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, type ButtonVariant, type ButtonSize };
