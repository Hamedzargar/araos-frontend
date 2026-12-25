import * as React from "react";
import { cn, toEnglishDigits } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** Icon rendered on the right side of the field. */
  rightIcon?: React.ReactNode;
  /** Element rendered on the left side of the field (e.g. a toggle button). */
  leftIcon?: React.ReactNode;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, type, rightIcon, leftIcon, onChange, inputMode, ...props },
    ref
  ) => {
    // Number inputs silently reject non-ASCII digits (e.g. Persian ۰-۹) in most
    // browsers, leaving ""/NaN and then null in the JSON payload. Render them
    // as text with a numeric keyboard and normalize digits to ASCII instead.
    const isNumeric = type === "number";

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (isNumeric) {
        const normalized = toEnglishDigits(event.target.value);
        if (normalized !== event.target.value) {
          event.target.value = normalized;
        }
      }
      onChange?.(event);
    };

    return (
      <div className="relative">
        <input
          type={isNumeric ? "text" : type}
          inputMode={isNumeric ? "decimal" : inputMode}
          ref={ref}
          onChange={handleChange}
          className={cn(
            "w-full rounded-lg border border-zinc-200 bg-white py-2.5 px-3 text-sm text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-500",
            rightIcon && "pr-10",
            leftIcon && "pl-10",
            className
          )}
          {...props}
        />
        {/* sady: وسط‌چین دقیق آیکون‌های چپ و راست ورودی */}
        {rightIcon && (
          <span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center text-zinc-400">
            {rightIcon}
          </span>
        )}
        {leftIcon && (
          <span className="absolute left-3 top-1/2 flex -translate-y-1/2 items-center justify-center text-zinc-400">
            {leftIcon}
          </span>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
