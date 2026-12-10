// components/ui/react-select-styles.ts
import { cn } from "@/lib/utils";

/** Shared `classNames` prop for react-select used across feature forms. */
export const selectClassNames = {
  control: ({ isDisabled }: { isDisabled: boolean }) =>
    cn(
      "text-sm !bg-white !border-gray-300 !rounded-md",
      isDisabled && "!bg-zinc-50 !cursor-not-allowed"
    ),
  menu: () => "!bg-white border !rounded-md z-20",
  menuPortal: () => "!z-[60]",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    isSelected
      ? "!bg-blue-600 !text-white"
      : isFocused
        ? "!bg-blue-50 !text-gray-900"
        : "!text-gray-900",
  multiValue: () => "!bg-blue-100 !rounded",
  multiValueLabel: () => "!text-blue-800 text-xs px-1",
  multiValueRemove: () => "hover:!bg-blue-200 !text-blue-800",
  input: () => "!text-gray-900",
  placeholder: () => "text-gray-400",
  singleValue: ({ isDisabled }: { isDisabled: boolean }) =>
    cn("!text-gray-900", isDisabled && "!text-zinc-400"),
};

/**
 * Portal target for react-select menus. Rendering the menu in a portal to
 * <body> escapes modal/scroll containers (`overflow` clips the inline menu);
 * the z-index override above keeps it above the modal overlay (z-50).
 * Evaluated lazily so it is SSR-safe (`document` is undefined on the server).
 */
export function getSelectMenuPortalTarget() {
  return typeof document !== "undefined" ? document.body : null;
}