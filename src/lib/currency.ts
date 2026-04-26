/** Kenyan Shilling (ISO 4217) — app default for all money values */
export const APP_CURRENCY = 'KES' as const

/** Locale for number/currency presentation in Kenya */
export const APP_CURRENCY_LOCALE = 'en-KE'

/** Short label for forms and UI (Kenyan shilling) */
export const CURRENCY_SYMBOL_LABEL = 'KSh'

export function formatCurrency(
  amount: number,
  options?: Intl.NumberFormatOptions,
): string {
  return amount.toLocaleString(APP_CURRENCY_LOCALE, {
    style: 'currency',
    currency: APP_CURRENCY,
    maximumFractionDigits: 0,
    ...options,
  })
}

/** Use for stats where zero should read as an empty / unknown bar (same as previous USD behavior) */
export function formatCurrencyOrDash(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) return '—'
  return formatCurrency(amount)
}
