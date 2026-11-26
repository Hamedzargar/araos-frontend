"use client";

import { Copy } from "lucide-react";
import { toast } from "react-toastify";
import { ActionIcon, type ActionTone } from "./action-icon";

interface CopyButtonProps {
  /** Text copied to the clipboard. */
  value: string;
  /** Accessible label, also used as the native hover tooltip. */
  label?: string;
  tone?: ActionTone;
  className?: string;
  /** Toast shown after a successful copy. */
  successMessage?: string;
}

/** Icon-only button that copies `value` to the clipboard. */
export function CopyButton({
  value,
  label = "کپی",
  tone = "gray",
  className,
  successMessage = "کپی شد.",
}: CopyButtonProps) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(successMessage);
    } catch {
      toast.error("کپی ناموفق بود.");
    }
  };

  return (
    <ActionIcon
      icon={Copy}
      label={label}
      tone={tone}
      onClick={copy}
      className={className}
    />
  );
}
