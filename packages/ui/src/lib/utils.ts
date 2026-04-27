import crypto from "crypto"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { type KeyboardEvent, type SyntheticEvent } from "react"
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export const clsxMerge = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
export const joinClassNames = (...classNames: string[]) => classNames.join(" ")

export const generatePreviewPath = ({ path }: { path: string }) =>
  `/next/preview?path=${encodeURIComponent(path)}`

export function toKebabCase(input: string): string {
  return (input || "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/**
 * Format a number as USD currency
 * @param value - The numeric value to format
 * @param options - Optional formatting options
 * @returns Formatted currency string (e.g., "$50,000")
 */
export const formatCurrency = (
  value: number,
  options: {
    locale?: string
    currency?: string
    minimumFractionDigits?: number
    maximumFractionDigits?: number
    notation?: "standard" | "scientific" | "engineering" | "compact"
  } = {},
): string => {
  const {
    locale = "en-US",
    currency = "USD",
    minimumFractionDigits = 0,
    maximumFractionDigits = 0,
  } = options

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: options.notation || "standard",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value)
}

/**
 * Format a number as a timeline range
 * @param lowerNumber - The lower number of the range
 * @param upperNumber - The upper number of the range
 * @returns Formatted timeline range string (e.g., "1-3 mth", "6-9 mth", "1-12 mth", "1 yr", "Beyond")
 */
export const formatTimeline = (lowerNumber: number, upperNumber: number): string => {
  if (lowerNumber === 0 && upperNumber === 3) {
    return "1-3 mth"
  } else if (lowerNumber === 3 && upperNumber === 6) {
    return "3-6 mth"
  } else if (lowerNumber === 6 && upperNumber === 9) {
    return "6-9 mth"
  } else if (lowerNumber === 9 && upperNumber === 12) {
    return "9-12 mth"
  } else if (lowerNumber > 12) {
    return "1 yr - Beyond"
  }
  return "NaN"
}

/**
 * Safely extracts an ID from a value that could be a string, object with id, or null/undefined
 * @param value - The value to extract ID from. Can be:
 *   - A string (returns the string)
 *   - An object with an `id` property (returns id.toString())
 *   - null/undefined (returns undefined)
 *   - Any other value (returns undefined)
 * @returns The extracted ID as a string, or undefined if no valid ID found
 */
export const toId = (value: unknown): string | undefined => {
  if (value === null || value === undefined) {
    return undefined
  }

  if (typeof value === "string") {
    return value.trim() || undefined
  }

  if (typeof value === "object" && value !== null && "id" in value) {
    const id = (value as { id: unknown }).id
    if (id === null || id === undefined) {
      return undefined
    }
    return String(id).trim() || undefined
  }

  return undefined
}

/**
 * Converts a string to lower_snake_case.
 * Replaces spaces and special characters with underscores, and lowercases all letters.
 * @param str - The input string
 * @returns The lower_snake_case string
 */
export const toLowerSnakeCase = (str: string): string =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")

export const handleKeyboardEvent =
  <Type = Element>(
    key: KeyboardEvent["key"] | Array<KeyboardEvent["key"]>,
    callback: (event: SyntheticEvent<Type>) => void,
  ) =>
  (event: KeyboardEvent<Type>) => {
    const keys = Array.isArray(key) ? key : [key]

    if (keys.includes(event.key)) {
      callback(event)
    }
  }

export function randomNumberBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function emailHash(email: string, take: number = 10): string {
  const h = crypto
    .createHash("sha256")
    .update(email || "")
    .digest("hex")
  return h.slice(0, Math.max(1, take))
}

export function safeJoin(parts: Array<string | undefined | null>, sep = "-"): string {
  return parts.filter(Boolean).join(sep)
}

export function formatYYYYMMDD(dateInput?: string | Date | null): string | undefined {
  if (!dateInput) return undefined
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput
  if (isNaN(d.getTime())) return undefined
  const yyyy = d.getFullYear().toString()
  const mm = (d.getMonth() + 1).toString().padStart(2, "0")
  const dd = d.getDate().toString().padStart(2, "0")
  return `${yyyy}${mm}${dd}`
}

// TODO: create format DD-MM-YY
export const formatDDMMYY = (dateInput?: string | Date | null): string | undefined => {
  if (!dateInput) return undefined
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput
  if (isNaN(d.getTime())) return undefined
  const dd = d.getDate().toString().padStart(2, "0")
  const mm = (d.getMonth() + 1).toString().padStart(2, "0")
  const yyyy = d.getFullYear().toString()
  return `${dd}-${mm}-${yyyy}`
}
