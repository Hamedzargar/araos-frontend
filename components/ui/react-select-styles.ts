// components/ui/react-select-styles.ts
/** Shared `classNames` prop for react-select used across feature forms. */
export const selectClassNames = {
  control: () =>
    "text-sm !bg-white !border-gray-300 !rounded-md",
  menu: () => "!bg-white border !rounded-md z-20",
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
  singleValue: () => "!text-gray-900",
};