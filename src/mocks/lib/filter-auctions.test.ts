import { describe, expect, it } from "vitest";

import type { AuctionListRequest } from "@shared/api/types";

import { toAuctionListItem } from "@mocks/db/store";
import { seedRecords } from "@mocks/db/seed-data";

import { filterAuctions } from "./filter-auctions";

function listItems() {
  return seedRecords().map(toAuctionListItem);
}

function request(partial: Partial<AuctionListRequest> = {}): AuctionListRequest {
  return { page: 1, per_page: 100, ...partial };
}

describe("filterAuctions", () => {
  it("возвращает все записи без фильтров", () => {
    const { items, meta } = filterAuctions(listItems(), request());
    expect(items.length).toBe(19);
    expect(meta.total).toBe(19);
  });

  it("фильтрует по номеру заявки (без учёта регистра)", () => {
    const { items } = filterAuctions(listItems(), request({ cargo_num: "00000001059" }));
    expect(items.length).toBe(1);
    expect(items[0].main?.cargo_num).toBe("00000001059");
  });

  it("фильтрует по типу аукциона", () => {
    const { items } = filterAuctions(listItems(), request({ auc_type: ["Up"] }));
    expect(items.length).toBe(2);
    expect(items.every((item) => item.main?.auc_type === "Up")).toBe(true);
  });

  it("фильтрует по торговому статусу пользователя", () => {
    const { items } = filterAuctions(listItems(), request({ status: ["Winner"] }));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.trading?.status_mobile === "Winner")).toBe(true);
  });

  it("фильтрует по статусу аукциона (числовой код)", () => {
    const { items } = filterAuctions(listItems(), request({ statuses: [6] }));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.trading?.status === "Finished")).toBe(true);
  });

  it("фильтрует по городу погрузки", () => {
    const { items } = filterAuctions(listItems(), request({ load_city: "пермь" }));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.route?.load?.city === "Пермь")).toBe(true);
  });

  it("фильтрует по диапазону текущей цены", () => {
    const { items } = filterAuctions(
      listItems(),
      request({ current_price_from: 50000, current_price_to: 60000 }),
    );
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      const current = item.trading?.price?.current ?? 0;
      expect(current).toBeGreaterThanOrEqual(50000);
      expect(current).toBeLessThanOrEqual(60000);
    }
  });

  it("фильтрует только доступные для ставки", () => {
    const { items } = filterAuctions(listItems(), request({ is_available: true }));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => item.trading?.is_available)).toBe(true);
  });

  it("пагинирует и считает мету", () => {
    const { items, meta } = filterAuctions(listItems(), request({ page: 1, per_page: 5 }));
    expect(items.length).toBe(5);
    expect(meta.current_page).toBe(1);
    expect(meta.per_page).toBe(5);
    expect(meta.last_page).toBe(4);
    expect(meta.total).toBe(19);
  });
});
