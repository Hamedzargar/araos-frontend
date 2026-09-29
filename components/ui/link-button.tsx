import * as React from "react";
import Link from "next/link";
import { buttonClasses, type ButtonSize, type ButtonVariant } from "./button";

type LinkButtonProps = React.ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** A `next/link` styled as a `Button` — reuses the shared button classes. */
export function LinkButton({
  variant = "default",
  size = "default",
  className,
  ...props
}: LinkButtonProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
