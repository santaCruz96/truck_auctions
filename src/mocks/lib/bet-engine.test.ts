import { describe, expect, it } from "vitest";

import { makeAuction } from "../db/seed";
import {
  applyBet,
  makeMyBet,
  recomputeBets,
  validateBet,
} from "./bet-engine";

function downAuctionShow() {
  return makeAuction({
    auctionUuid: "3a05d045-0e67-4f85-b20a-de81d18bba7a",
    id: 1001,
    cargoNum: "00000001059",
    aucType: "Down",
    status: "Auction",
    load: {
      city: { name: "Пермь", region: "Пермский край" },
      address: "Транспортная 9",
      date: "2026-05-26T09:00:00",
    },
    unload: {
      city: { name: "Москва", region: "Московская область" },
      address: "Склад 14",
      date: "2026-05-27T09:00:00",
    },
    price: {
      start: 30000,
      current: 29000,
      available: 28500,
      min: 20000,
      max: 30000,
      step: 500,
    },
    canSetBet: true,
  }).show;
}

describe("validateBet", () => {
  it("принимает корректную ставку", () => {
    expect(validateBet(downAuctionShow(), 28500)).toEqual([]);
  });

  it("отклоняет не-число", () => {
    const errors = validateBet(downAuctionShow(), "29000" as unknown);
    expect(errors.some((e) => e.code === "required")).toBe(true);
  });

  it("для аукциона на понижение отклоняет ставку не ниже текущей", () => {
    const errors = validateBet(downAuctionShow(), 29000);
    expect(errors.some((e) => e.code === "below_current")).toBe(true);
  });

  it("отклоняет ставку ниже минимума", () => {
    const errors = validateBet(downAuctionShow(), 15000);
    expect(errors.some((e) => e.code === "min_value")).toBe(true);
  });

  it("отклоняет ставку выше максимума", () => {
    const errors = validateBet(downAuctionShow(), 31000);
    expect(errors.some((e) => e.code === "max_value")).toBe(true);
  });

  it("отклоняет ставку, не кратную шагу", () => {
    const errors = validateBet(downAuctionShow(), 28700);
    expect(errors.some((e) => e.code === "step")).toBe(true);
  });

  it("для закрытого аукциона отклоняет ставку", () => {
    const show = downAuctionShow();
    show.trading.can_set_bet = false;
    const errors = validateBet(show, 28500);
    expect(errors.some((e) => e.code === "bet_not_allowed")).toBe(true);
  });
});

describe("recomputeBets", () => {
  it("для понижения сортирует по возрастанию цены и ставит места", () => {
    const bets = [
      makeMyBet(1001, 29500, 1),
      makeMyBet(1001, 28500, 2),
      makeMyBet(1001, 29000, 3),
    ];
    const ranked = recomputeBets(bets, "Down");
    expect(ranked.map((bet) => bet.price_with_vat)).toEqual([28500, 29000, 29500]);
    expect(ranked.map((bet) => bet.place)).toEqual([1, 2, 3]);
  });

  it("отменённые ставки помечаются без места и не занимают позиции", () => {
    const bets = [
      { ...makeMyBet(1001, 29500, 1), is_rejected: true, cancel_reason: "отказ" },
      makeMyBet(1001, 28500, 2),
    ];
    const ranked = recomputeBets(bets, "Down");
    expect(ranked[0].place).toBe(1);
    expect(ranked[0].price_with_vat).toBe(28500);
    expect(ranked[1].place).toBeNull();
  });

  it("для повышения сортирует по убыванию цены", () => {
    const bets = [
      makeMyBet(1001, 10000, 1),
      makeMyBet(1001, 11500, 2),
      makeMyBet(1001, 10500, 3),
    ];
    const ranked = recomputeBets(bets, "Up");
    expect(ranked.map((bet) => bet.price_with_vat)).toEqual([11500, 10500, 10000]);
  });
});

describe("applyBet", () => {
  it("добавляет ставку, обновляет текущую цену и статус участника", () => {
    const record = makeAuction({
      auctionUuid: "3a05d045-0e67-4f85-b20a-de81d18bba7a",
      id: 1001,
      cargoNum: "00000001059",
      aucType: "Down",
      status: "Auction",
      load: {
        city: { name: "Пермь", region: "Пермский край" },
        address: "Транспортная 9",
        date: "2026-05-26T09:00:00",
      },
      unload: {
        city: { name: "Москва", region: "Московская область" },
        address: "Склад 14",
        date: "2026-05-27T09:00:00",
      },
      price: {
        start: 30000,
        current: 29000,
        min: 20000,
        max: 30000,
        step: 500,
      },
      canSetBet: true,
    });

    let betId = 1000;
    const result = applyBet(record, 28500, () => betId++);

    expect(result.show.trading.price?.current).toBe(28500);
    expect(result.show.trading.your?.bet).toBe(true);
    expect(result.show.trading.status_mobile).toBe("Leading");
    expect(record.bets.length).toBe(1);
    expect(record.bets[0].price_with_vat).toBe(28500);
  });
});
