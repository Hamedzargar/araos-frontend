import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"

/** Converts Persian/Arabic-Indic digits to ASCII (e.g. "۱۴۰۵/۰۲/۱۲" → "1405/02/12"). */
export function toEnglishDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const index = PERSIAN_DIGITS.indexOf(digit)
    return String(index !== -1 ? index : ARABIC_DIGITS.indexOf(digit))
  })
}
