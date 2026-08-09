import { z } from "zod";

export const AUCTION_TYPE_FILTER_OPTIONS = [
  "Request",
  "Up",
  "Down",
  "FixPrice",
] as const;

export const AUCTION_STATUS_FILTER_OPTIONS = [
  "Planning",
  "Auction",
  "DeterminateWinner",
  "WaitDeal",
  "InProgress",
  "Finished",
  "Stopped",
] as const;

export const TRADING_STATUS_FILTER_OPTIONS = [
  "NotParticipating",
  "Leading",
  "Losing",
  "OnPending",
  "Confirmed",
  "ChoosingWinner",
  "Winner",
  "Accepted",
] as const;

function commaSeparatedArray<T extends z.ZodType>(itemSchema: T) {
  return z.preprocess(
    (value) => {
      if (typeof value === "string" && value.length > 0) return value.split(",");
      if (Array.isArray(value)) return value;
      return [];
    },
    z.array(itemSchema).catch([]),
  );
}

const boolFromUrl = z.preprocess(
  (value) => {
    if (typeof value === "boolean") return value;
    if (value === "1" || value === "true") return true;
    if (value === "0" || value === "false") return false;
    return undefined;
  },
  z.boolean().default(false).catch(false),
);

const nullableNumberFromUrl = z.preprocess(
  (value) => {
    if (value === undefined || value === null || value === "" || value === "null") {
      return undefined;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : undefined;
  },
  z.number().positive().nullable().default(null).catch(null),
);

export const auctionFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1).catch(1),
  per_page: z.coerce.number().int().min(1).max(100).default(9).catch(9),
  cargo_num: z.string().default("").catch(""),
  status: commaSeparatedArray(z.enum(TRADING_STATUS_FILTER_OPTIONS)),
  statuses: commaSeparatedArray(z.enum(AUCTION_STATUS_FILTER_OPTIONS)),
  auc_type: commaSeparatedArray(z.enum(AUCTION_TYPE_FILTER_OPTIONS)),
  load_city: z.string().default("").catch(""),
  unload_city: z.string().default("").catch(""),
  load_date_from: z.string().default("").catch(""),
  load_date_to: z.string().default("").catch(""),
  is_available: boolFromUrl,
  is_bidder: boolFromUrl,
  current_price_from: nullableNumberFromUrl,
  current_price_to: nullableNumberFromUrl,
});

export type AuctionFiltersSearch = z.infer<typeof auctionFiltersSchema>;

export function parseSearchParams(search: unknown): AuctionFiltersSearch {
  const result = auctionFiltersSchema.safeParse(search ?? {});
  return result.success ? result.data : auctionFiltersSchema.parse({});
}

type RawSearch = Record<string, string | number | boolean | Array<string | number>>;

export function stringifySearch(search: RawSearch): string {
  const params = new URLSearchParams();
  Object.entries(search).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(key, value.join(","));
      return;
    }
    if (typeof value === "boolean") {
      params.set(key, value ? "1" : "0");
      return;
    }
    params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function parseSearch(raw: string): Record<string, string> {
  const params = new URLSearchParams(raw);
  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

/** Сериализует валидированные search-параметры в компактную URL-строку. */
export function serializeSearchParams(search: Record<string, unknown>): string {
  const params = new URLSearchParams();
  Object.entries(search).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "" || value === false) return;
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(key, value.join(","));
      return;
    }
    if (typeof value === "boolean") {
      params.set(key, value ? "1" : "0");
      return;
    }
    params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Собирает компактный объект search-параметров для записи в URL. */
export function filtersToSearchParams(
  filters: AuctionFiltersSearch,
): RawSearch {
  return {
    page: filters.page,
    per_page: filters.per_page,
    cargo_num: filters.cargo_num,
    status: filters.status,
    statuses: filters.statuses,
    auc_type: filters.auc_type,
    load_city: filters.load_city,
    unload_city: filters.unload_city,
    load_date_from: filters.load_date_from,
    load_date_to: filters.load_date_to,
    is_available: filters.is_available,
    is_bidder: filters.is_bidder,
    current_price_from: filters.current_price_from ?? "",
    current_price_to: filters.current_price_to ?? "",
  };
}
