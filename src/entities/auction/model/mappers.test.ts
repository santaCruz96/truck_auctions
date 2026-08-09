import { describe, expect, it } from "vitest";

import {
  mapAuctionToCardVm,
  resolvePrimaryAction,
  type AuctionCardVm,
} from "./mappers";

describe("resolvePrimaryAction", () => {
  it("возвращает set-bet, если торги открыты и ставки ещё нет", () => {
    expect(
      resolvePrimaryAction({ can_set_bet: true, is_bidder: false, your: null }),
    ).toBe("set-bet");
  });

  it("возвращает change-bet, если у пользователя уже есть ставка", () => {
    expect(
      resolvePrimaryAction({
        can_set_bet: true,
        is_bidder: true,
        your: { bet: true },
      }),
    ).toBe("change-bet");
  });

  it("возвращает view-bets участнику, если торги закрыты", () => {
    expect(
      resolvePrimaryAction({ can_set_bet: false, is_bidder: true, your: null }),
    ).toBe("view-bets");
  });

  it("возвращает disabled постороннему при закрытых торгах", () => {
    expect(
      resolvePrimaryAction({ can_set_bet: false, is_bidder: false, your: null }),
    ).toBe("disabled");
  });

  it("безопасно работает с undefined (неполный ответ API)", () => {
    expect(resolvePrimaryAction(undefined)).toBe("disabled");
    expect(resolvePrimaryAction({ can_set_bet: undefined, is_bidder: undefined })).toBe(
      "disabled",
    );
  });
});

describe("mapAuctionToCardVm", () => {
  it("маппит полную запись списка в ViewModel карточки", () => {
    const item = {
      main: {
        order_uid: "3a05d045-0e67-4f85-b20a-de81d18bba7a",
        cargo_num: "00000001059",
        auc_type: "Down",
        price_per_km: 19.33,
      },
      route: {
        load: { city: "Пермь", date: "2026-05-26T09:00:00" },
        unload: { city: "Москва", date: "2026-05-27T09:00:00" },
      },
      cargo: {
        name: "Мороженое",
        weight: 20,
        volume: 82,
        body_type: "рефрижератор",
        truck_count: 1,
      },
      trading: {
        status: "Auction",
        status_mobile: "Leading",
        bid_measurement_type: "PerRoute",
        can_set_bet: true,
        is_bidder: true,
        is_available: true,
        price: { current: 29000, start: 30000 },
        your: { bet: true, last_bet: 29000 },
      },
    } as const;

    const vm: AuctionCardVm = mapAuctionToCardVm(item as never);
    expect(vm.auctionUuid).toBe("3a05d045-0e67-4f85-b20a-de81d18bba7a");
    expect(vm.cargoNum).toBe("00000001059");
    expect(vm.aucType).toBe("Down");
    expect(vm.auctionStatus).toBe("Auction");
    expect(vm.loadCity).toBe("Пермь");
    expect(vm.cargoName).toBe("Мороженое");
    expect(vm.cargoWeight).toBe(20);
    expect(vm.currentPrice).toBe(29000);
    expect(vm.pricePerKm).toBe(19.33);
    expect(vm.hasMyBet).toBe(true);
    expect(vm.isAvailable).toBe(true);
    expect(vm.primaryAction).toBe("change-bet");
  });

  it("переживает отсутствие опциональных блоков main/trading/route", () => {
    const vm = mapAuctionToCardVm({} as never);
    expect(vm.auctionUuid).toBe("");
    expect(vm.cargoNum).toBe("");
    expect(vm.aucType).toBe("Unknown");
    expect(vm.auctionStatus).toBe("Unknown");
    expect(vm.loadCity).toBe("—");
    expect(vm.cargoName).toBe("—");
    expect(vm.canSetBet).toBe(false);
    expect(vm.primaryAction).toBe("disabled");
  });
});
