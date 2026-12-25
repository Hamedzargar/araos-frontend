"use client";

import ReactSelect from "react-select";
import AsyncSelectBase from "react-select/async";
import type { GroupBase } from "react-select";
import {
  getSelectMenuPortalTarget,
  selectClassNames,
} from "@/components/ui/react-select-styles";

export interface SelectOption {
  value: number | string;
  label: string;
  /** Per-option disabled state (react-select supports this). */
  isDisabled?: boolean;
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

interface AsyncSelectProps<Option extends SelectOption = SelectOption> {
  /** Resolves the option list for the current search term. */
  loadOptions: (inputValue: string) => Promise<Option[]>;
  /** Autoload `loadOptions("")` on mount. Defaults to false. */
  defaultOptions?: boolean;
  cacheOptions?: boolean;
  value?: Option | null;
  onChange: (value: Option | null) => void;
  /** Controlled input text (lets the field hold free text, not just a selection). */
  inputValue?: string;
  onInputChange?: (value: string, action: string) => void;
  placeholder?: string;
  isClearable?: boolean;
  isDisabled?: boolean;
  instanceId?: string;
  // sady: پیام خالی بودن می‌تواند بر اساس متن جست‌وجو پویا باشد
  noOptionsMessage?: string | ((inputValue: string) => string);
  // sady: رندر سفارشی گزینه‌ها (مثلاً عکس کوچک + نام + کد کالا)
  formatOptionLabel?: (option: Option) => React.ReactNode;
}

/** Async (server-searched) single select, styled like `Select`. */
export function AsyncSelect<Option extends SelectOption = SelectOption>({
  loadOptions,
  defaultOptions = false,
  cacheOptions = true,
  value,
  onChange,
  inputValue,
  onInputChange,
  placeholder = "جستجو کنید...",
  isClearable = false,
  isDisabled = false,
  instanceId,
  noOptionsMessage = "نتیجه‌ای یافت نشد",
  formatOptionLabel,
}: AsyncSelectProps<Option>) {
  return (
    <AsyncSelectBase<Option, false, GroupBase<Option>>
      instanceId={instanceId}
      cacheOptions={cacheOptions}
      defaultOptions={defaultOptions}
      isClearable={isClearable}
      isDisabled={isDisabled}
      isSearchable
      placeholder={placeholder}
      noOptionsMessage={({ inputValue }) =>
        typeof noOptionsMessage === "function"
          ? noOptionsMessage(inputValue ?? "")
          : noOptionsMessage
      }
      loadOptions={loadOptions}
      value={value ?? null}
      inputValue={inputValue}
      onInputChange={(val, meta) => onInputChange?.(val, meta.action)}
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