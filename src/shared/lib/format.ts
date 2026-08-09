const RUB_CURRENCIES: Record<string, string> = {
  "643": "RUB",
  RUB: "RUB",
};

function resolveCurrency(currencyCode?: string | null): string {
  if (currencyCode) {
    return RUB_CURRENCIES[currencyCode] ?? currencyCode;
  }
  return "RUB";
}

export function formatMoney(
  value: number | null | undefined,
  currencyCode?: string | null,
  options?: { withDecimals?: boolean },
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const maximumFractionDigits = options?.withDecimals ? 2 : 0;
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: resolveCurrency(currencyCode),
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(value);
}

export function formatDate(
  iso: string | null | undefined,
  options?: { withTime?: boolean },
): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(options?.withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(date);
}

export function plural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
