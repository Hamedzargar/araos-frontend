"use client";

import * as React from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { Input } from "./input";

const PasswordInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof Input>
>(({ className, ...props }, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);

  return (
    <Input
      ref={ref}
      {...props}
      type={showPassword ? "text" : "password"}
      rightIcon={<Lock className="h-4 w-4" />}
      leftIcon={
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-200"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </button>
      }
      className={className}
      {...props}
    />
  );
});
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };