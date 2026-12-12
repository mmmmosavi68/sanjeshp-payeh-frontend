/**
 * تاریخ‌های API در UTC هستند ولی ممکن است بدون پسوند Z برسند (EF Core).
 * بدون این اصلاح، مرورگر آن را به وقت محلی می‌خواند و ساعت‌ها جابه‌جا می‌شود.
 */
export function parseApiDate(value: string): Date {
  const hasZone = /(Z|[+-]\d{2}:?\d{2})$/i.test(value);
  return new Date(hasZone ? value : `${value}Z`);
}

/**
 * فرمت یکسان تاریخ و ساعت در کل برنامه:
 * فارسی: ۲۰:۰۰ - ۱۴۰۵/۰۹/۲۱
 * انگلیسی: 08:00 PM - 12/12/2026
 */
export function formatDateTime(value: string | Date | null | undefined, locale: string = "fa-IR"): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  const isPersian = locale === "fa" || locale.startsWith("fa-");

  const dateLocale = isPersian ? "fa-IR-u-ca-persian" : "en-US";
  const timeLocale = isPersian ? "fa-IR" : "en-US";

  const formattedDate = new Intl.DateTimeFormat(dateLocale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

  const formattedTime = new Intl.DateTimeFormat(timeLocale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: isPersian ? "h23" : "h12",
  }).format(date);

  return `${formattedTime} - ${formattedDate}`;
}
