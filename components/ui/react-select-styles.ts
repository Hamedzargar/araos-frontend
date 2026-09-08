// components/ui/react-select-styles.ts
/** Shared `classNames` prop for react-select used across feature forms. */
export const selectClassNames = {
  control: () =>
    "text-sm !bg-white dark:!bg-zinc-800 !border-gray-300 dark:!border-zinc-700 !rounded-md",
  menu: () => "dark:!bg-zinc-800 border dark:!border-zinc-700 z-20",
  option: ({ isFocused, isSelected }: { isFocused: boolean; isSelected: boolean }) =>
    isSelected
      ? "!bg-blue-600 !text-white"
      : isFocused
        ? "!bg-blue-50 dark:!bg-zinc-700 !text-gray-900 dark:!text-white"
        : "!text-gray-900 dark:!text-white",
  multiValue: () => "!bg-blue-100 dark:!bg-zinc-700 !rounded",
  multiValueLabel: () => "!text-blue-800 dark:!text-zinc-200 text-xs px-1",
  multiValueRemove: () =>
    "hover:!bg-blue-200 dark:hover:!bg-zinc-600 !text-blue-800 dark:!text-zinc-200",
  input: () => "dark:!text-white",
  placeholder: () => "text-gray-400",
  singleValue: () => "dark:!text-white",
};