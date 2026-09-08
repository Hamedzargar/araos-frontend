"use client";

import * as React from "react";
import { Bold, Italic, Underline, List, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface RichTextEditorProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  className?: string;
}

const TOOLS = [
  { command: "bold", icon: Bold, title: "ضخیم" },
  { command: "italic", icon: Italic, title: "مورب" },
  { command: "underline", icon: Underline, title: "زیرخط" },
  { command: "insertUnorderedList", icon: List, title: "لیست نامرتب" },
  { command: "insertOrderedList", icon: ListOrdered, title: "لیست مرتب" },
] as const;

/**
 * Lightweight RTL-aware rich text editor built on contentEditable.
 * Keeps the HTML in sync with react-hook-form state without any
 * third-party editor dependency.
 */
export function RichTextEditor({
  label,
  value,
  onChange,
  error,
  placeholder,
  className,
}: RichTextEditorProps) {
  const editorRef = React.useRef<HTMLDivElement>(null);

  // Sync external/form resets into the editor unless the user is typing in it.
  React.useEffect(() => {
    const el = editorRef.current;
    if (el && document.activeElement !== el && el.innerHTML !== value) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const exec = (command: string) => {
    editorRef.current?.focus();
    document.execCommand(command);
    onChange(editorRef.current?.innerHTML ?? "");
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && <Label>{label}</Label>}

      <div
        className={cn(
          "overflow-hidden rounded-md border bg-white transition-all dark:bg-zinc-800",
          error
            ? "border-red-400 focus-within:border-red-500"
            : "border-zinc-300 focus-within:border-main-500 dark:border-zinc-700"
        )}
      >
        <div className="flex items-center gap-0.5 border-b border-zinc-200 px-2 py-1.5 dark:border-zinc-700">
          {TOOLS.map(({ command, icon: Icon, title }) => (
            <button
              key={command}
              type="button"
              title={title}
              onClick={() => exec(command)}
              className="rounded p-1.5 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          dir="rtl"
          role="textbox"
          aria-multiline="true"
          data-placeholder={placeholder}
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          onBlur={(e) => onChange(e.currentTarget.innerHTML)}
          className={cn(
            "prose-sm min-h-[140px] w-full px-3 py-2 text-sm leading-relaxed text-zinc-900 outline-none dark:text-white",
            "[&:empty]:before:text-zinc-400 [&:empty]:before:content-[attr(data-placeholder)]"
          )}
        />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
