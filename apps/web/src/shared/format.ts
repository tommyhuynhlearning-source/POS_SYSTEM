const currency = import.meta.env.VITE_CURRENCY || "USD";
const locale = currency === "VND" ? "vi-VN" : "en-US";
const minorFactor =
  10 **
  (new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).resolvedOptions().maximumFractionDigits ?? 2);
const timezone = import.meta.env.VITE_TIMEZONE || "UTC";

export const localDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const restaurantDateTime = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(value));

export const money = (amountMinor: number) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(
    amountMinor / minorFactor,
  );

export { currency, locale, minorFactor, timezone };
