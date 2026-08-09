import { describe, expect, it } from "vitest";

import type { AuctionShowTradingPrice } from "@shared/api";

import { buildSetBetSchema, suggestedPrice } from "./set-bet-schema";

function parse(price: AuctionShowTradingPrice, value: unknown) {
  return buildSetBetSchema(price).safeParse({ price: value });
}

describe("buildSetBetSchema", () => {
  const price: AuctionShowTradingPrice = {
    start: 30000,
    current: 29000,
    min: 20000,
    max: 30000,
    step: 500,
  };

  it("принимает корректную ставку в диапазоне", () => {
    expect(parse(price, 28500).success).toBe(true);
  });

  it("принимает нижнюю границу", () => {
    expect(parse(price, 20000).success).toBe(true);
  });

  it("отклоняет значение ниже минимума", () => {
    const result = parse(price, 15000);
    expect(result.success).toBe(false);
  });

  it("отклоняет значение выше максимума", () => {
    expect(parse(price, 31000).success).toBe(false);
  });

  it("отклоняет не-число и пустоту", () => {
    expect(parse(price, undefined).success).toBe(false);
    expect(parse(price, NaN).success).toBe(false);
  });

  it("отклоняет значение, не кратное шагу", () => {
    const result = parse(price, 28700);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("500");
    }
  });

  it("принимает значение, кратное шагу относительно базы", () => {
    // 30000 - 20000 = 10000, кратно 500
    expect(parse(price, 30000).success).toBe(true);
    expect(parse(price, 20000 + 500).success).toBe(true);
  });

  it("при фиксированной цене требует точное значение", () => {
    const fix: AuctionShowTradingPrice = {
      start: 25000,
      current: 25000,
      min: 25000,
      max: 25000,
      step: null,
    };
    expect(parse(fix, 25000).success).toBe(true);
    expect(parse(fix, 25001).success).toBe(false);
  });
});

describe("suggestedPrice", () => {
  const price: AuctionShowTradingPrice = {
    start: 30000,
    current: 29000,
    available: 28500,
    min: 20000,
    step: 500,
  };

  it("для аукциона на понижение подсказывает доступную цену", () => {
    expect(suggestedPrice(price, "Down")).toBe(28500);
  });

  it("для аукциона на повышение подсказывает текущая + шаг", () => {
    expect(suggestedPrice(price, "Up")).toBe(29500);
  });

  it("для фикс-цены подсказывает стартовую цену", () => {
    expect(suggestedPrice(price, "FixPrice")).toBe(30000);
  });

  it("возвращает null без данных о цене", () => {
    expect(suggestedPrice(null, "Down")).toBeNull();
  });
});
