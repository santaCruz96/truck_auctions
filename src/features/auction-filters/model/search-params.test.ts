import { describe, expect, it } from "vitest";

import {
  auctionFiltersSchema,
  parseSearch,
  parseSearchParams,
  serializeSearchParams,
  type AuctionFiltersSearch,
} from "./search-params";

function parseAsSearch(
  raw: string | Record<string, unknown>,
): unknown {
  if (typeof raw === "string") {
    const params = new URLSearchParams(raw);
    const record: Record<string, unknown> = {};
    params.forEach((value, key) => {
      record[key] = value;
    });
    return record;
  }
  return raw;
}

describe("auctionFiltersSchema", () => {
  it("возвращает значения по умолчанию для пустого поиска", () => {
    const result = auctionFiltersSchema.safeParse({});
    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      page: 1,
      per_page: 9,
      cargo_num: "",
      status: [],
      statuses: [],
      auc_type: [],
      load_city: "",
      unload_city: "",
      load_date_from: "",
      load_date_to: "",
      is_available: false,
      is_bidder: false,
      current_price_from: null,
      current_price_to: null,
    });
  });

  it("парсит массивы из comma-separated строки (ручной URL)", () => {
    const raw = parseAsSearch("statuses=Auction,Finished&auc_type=Up,Down");
    const result = auctionFiltersSchema.safeParse(raw);
    expect(result.success).toBe(true);
    expect(result.data?.statuses).toEqual(["Auction", "Finished"]);
    expect(result.data?.auc_type).toEqual(["Up", "Down"]);
  });

  it("принимает массивы как есть (сериализация роутера JSON)", () => {
    const result = auctionFiltersSchema.safeParse({
      status: ["Leading", "Losing"],
      statuses: ["Auction"],
      auc_type: ["Down"],
    });
    expect(result.success).toBe(true);
    expect(result.data?.status).toEqual(["Leading", "Losing"]);
    expect(result.data?.statuses).toEqual(["Auction"]);
    expect(result.data?.auc_type).toEqual(["Down"]);
  });

  it("отбрасывает массив целиком, если есть некорректное значение", () => {
    const result = auctionFiltersSchema.safeParse({
      statuses: ["Auction", "Bogus"],
      auc_type: ["bogus"],
    });
    expect(result.data?.statuses).toEqual([]);
    expect(result.data?.auc_type).toEqual([]);
  });

  it("парсит булевы из строк 1/true/0/false", () => {
    const raw = parseAsSearch("is_available=1&is_bidder=false");
    const result = auctionFiltersSchema.safeParse(raw);
    expect(result.data?.is_available).toBe(true);
    expect(result.data?.is_bidder).toBe(false);
  });

  it("принимает булевы как есть (сериализация роутера)", () => {
    const result = auctionFiltersSchema.safeParse({
      is_available: true,
      is_bidder: false,
    });
    expect(result.data?.is_available).toBe(true);
    expect(result.data?.is_bidder).toBe(false);
  });

  it("парсит цену из строки и null", () => {
    const raw = parseAsSearch("current_price_from=10000&current_price_to=null");
    const result = auctionFiltersSchema.safeParse(raw);
    expect(result.data?.current_price_from).toBe(10000);
    expect(result.data?.current_price_to).toBe(null);
  });

  it("принимает числа и null как есть (сериализация роутера)", () => {
    const result = auctionFiltersSchema.safeParse({
      current_price_from: 10000,
      current_price_to: null,
    });
    expect(result.data?.current_price_from).toBe(10000);
    expect(result.data?.current_price_to).toBe(null);
  });

  it("корректно читает page/per_page", () => {
    const raw = parseAsSearch("page=3&per_page=12");
    const result = auctionFiltersSchema.safeParse(raw);
    expect(result.data?.page).toBe(3);
    expect(result.data?.per_page).toBe(12);
  });

  it("parseSearchParams возвращает дефолты для мусорного входа", () => {
    const result = parseSearchParams({ status: "not-an-array", page: -5 });
    expect(result.page).toBe(1);
    expect(result.status).toEqual([]);
  });

  it("serializeSearchParams пропускает пустые и falsy значения", () => {
    const search: AuctionFiltersSearch = {
      ...parseSearchParams({}),
      cargo_num: "",
      load_city: "",
      status: [],
      is_available: false,
      current_price_from: null,
    };
    const query = serializeSearchParams(search);
    expect(query).toBe("?page=1&per_page=9");
  });

  it("round-trip: serialize -> parse -> schema сохраняет данные", () => {
    const next: AuctionFiltersSearch = {
      ...parseSearchParams({}),
      page: 3,
      per_page: 12,
      cargo_num: "0001",
      statuses: ["Auction", "Finished"],
      auc_type: ["Down"],
      load_city: "Пермь",
      is_available: true,
      current_price_from: 10000,
    };

    const raw = parseSearch(serializeSearchParams(next));
    const parsed = auctionFiltersSchema.parse(raw);

    expect(parsed).toEqual(next);
  });

  it("serializeSearchParams сериализует значения в компактную строку", () => {
    const search: AuctionFiltersSearch = {
      ...parseSearchParams({}),
      statuses: ["Auction", "Finished"],
      auc_type: ["Down"],
      is_available: true,
      current_price_from: 10000,
    };
    const query = serializeSearchParams(search);
    expect(parseSearch(query)).toEqual({
      page: "1",
      per_page: "9",
      statuses: "Auction,Finished",
      auc_type: "Down",
      is_available: "1",
      current_price_from: "10000",
    });
  });
});
