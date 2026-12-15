"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface JsonEditorProps {
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
}

/**
 * Textarea JSON editor with validation; only emits valid JSON. The parent
 * remounts this editor (via `key`) when the stored value is replaced.
 */
export function JsonEditor({ value, onChange, disabled = false }: JsonEditorProps) {
  const [text, setText] = useState(() => JSON.stringify(value ?? null, null, 2));
  const [error, setError] = useState<string | null>(null);

  const handleChange = (next: string) => {
    setText(next);
    try {
      const parsed = next.trim() === "" ? null : JSON.parse(next);
      setError(null);
      onChange(parsed);
    } catch {
      setError("JSON نامعتبر است");
    }
  };

  return (
    <div className="space-y-1.5">
      <Textarea
        dir="ltr"
        rows={8}
        value={text}
        disabled={disabled}
        onChange={(e) => handleChange(e.target.value)}
        className={cn("font-mono text-xs", error && "border-red-300")}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
