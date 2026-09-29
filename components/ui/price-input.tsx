import * as React from "react";
import { Input } from "@/components/ui/input";
import { formatPrice, parsePrice } from "@/lib/utils";

type PriceInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "type" | "inputMode"
> & {
  /** Raw value (digits only, no separators) — the same shape sent to the API. */
  value?: string | number | null;
  defaultValue?: string | number | null;
  /** Emits the raw digit string (separators stripped) so callers never submit the divider. */
  onValueChange?: (value: string) => void;
};

const PriceInput = React.forwardRef<HTMLInputElement, PriceInputProps>(
  ({ value, defaultValue, onValueChange, ...props }, ref) => (
    <Input
      ref={ref}
      type="text"
      inputMode="numeric"
      value={formatPrice(value)}
      defaultValue={defaultValue != null ? formatPrice(defaultValue) : undefined}
      onChange={(e) => onValueChange?.(parsePrice(e.target.value))}
      {...props}
    />
  )
);
PriceInput.displayName = "PriceInput";

export { PriceInput };
