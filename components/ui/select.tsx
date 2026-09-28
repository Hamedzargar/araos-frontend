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
  /** Custom renderer for each option (and the selected value), e.g. a swatch. */
  formatOptionLabel?: (option: Option) => React.ReactNode;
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
  formatOptionLabel,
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
      formatOptionLabel={
        formatOptionLabel ? (opt) => formatOptionLabel(opt as Option) : undefined
      }
      classNames={selectClassNames}
      menuPortalTarget={getSelectMenuPortalTarget()}
    />
  );
}

interface MultiSelectProps<Option extends SelectOption = SelectOption> {
  options: Option[];
  value: Option[];
  onChange: (value: Option[]) => void;
  placeholder?: string;
  isDisabled?: boolean;
  instanceId?: string;
  noOptionsMessage?: string;
  /** Custom renderer for each option (and the selected value), e.g. a swatch. */
  formatOptionLabel?: (option: Option) => React.ReactNode;
}

export function MultiSelect<Option extends SelectOption = SelectOption>({
  options,
  value,
  onChange,
  placeholder = "انتخاب کنید...",
  isDisabled = false,
  instanceId,
  noOptionsMessage = "نتیجه‌ای یافت نشد",
  formatOptionLabel,
}: MultiSelectProps<Option>) {
  return (
    <ReactSelect<Option, true>
      instanceId={instanceId}
      isMulti
      isDisabled={isDisabled}
      isSearchable
      closeMenuOnSelect={false}
      placeholder={placeholder}
      noOptionsMessage={() => noOptionsMessage}
      options={options}
      value={value}
      onChange={(opts) => onChange(opts ? [...opts] : [])}
      formatOptionLabel={
        formatOptionLabel ? (opt) => formatOptionLabel(opt as Option) : undefined
      }
      classNames={selectClassNames}
      menuPortalTarget={getSelectMenuPortalTarget()}
    />
  );
}