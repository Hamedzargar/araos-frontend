import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** Icon rendered on the right side of the field. */
  rightIcon?: React.ReactNode;
  /** Element rendered on the left side of the field (e.g. a toggle button). */
  leftIcon?: React.ReactNode;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, rightIcon, leftIcon, ...props }, ref) => (
    <div className="relative">
      <input
        type={type}
        ref={ref}
        className={cn(
          "w-full rounded-lg border border-zinc-200 bg-white py-2.5 px-3 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-500",
          rightIcon && "pr-10",
          leftIcon && "pl-10",
          className
        )}
        {...props}
      />
      {rightIcon && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
          {rightIcon}
        </span>
      )}
      {leftIcon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
          {leftIcon}
        </span>
      )}
    </div>
  )
);
Input.displayName = "Input";

export { Input };