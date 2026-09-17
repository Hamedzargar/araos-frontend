"use client";

import ReactSelect from "react-select";
import {
  getSelectMenuPortalTarget,
  selectClassNames,
} from "@/components/ui/react-select-styles";

export interface SelectOption {
  value: number | string;
  label: string;
}

interface SelectProps<Option extends SelectOption = SelectOption> {
  options: Option[];
  value?: Option | null;
  onChange: (value: Option | null) => void;
  placeholder?: string;
  isClearable?: boolean;
  isDisabled?: boolean;
  instanceId?: string;
  noOptionsMessage?: string;
}

export function Select<Option extends SelectOption = SelectOption>({
  options,
  value,
  onChange,
  placeholder = "انتخاب کنید...",
  isClearable = false,
  isDisabled = false,
  instanceId,
  noOptionsMessage = "نتیجه‌ای یافت نشد",
}: SelectProps<Option>) {
  return (
    <ReactSelect
      instanceId={instanceId}
      isClearable={isClearable}
      isDisabled={isDisabled}
      isSearchable
      placeholder={placeholder}
      noOptionsMessage={() => noOptionsMessage}
      options={options}
      value={value ?? null}
      onChange={(opt) => onChange(opt ?? null)}
      classNames={selectClassNames}
      menuPortalTarget={getSelectMenuPortalTarget()}
    />
  );
}