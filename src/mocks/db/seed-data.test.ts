import { describe, expect, it } from "vitest";

import { seedRecords } from "./seed-data";

describe("seedRecords", () => {
  it("создаёт детерминированный набор записей", () => {
    const records = seedRecords();
    expect(records.length).toBe(19);
  });

  it("все записи имеют уникальные uuid и id", () => {
    const records = seedRecords();
    const uuids = records.map((record) => record.auctionUuid);
    const ids = records.map((record) => record.show.main.id);
    expect(new Set(uuids).size).toBe(uuids.length);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("в каждой записи заявка и маршрут согласованы", () => {
    for (const record of seedRecords()) {
      expect(record.show.main.order_uid).toBe(record.auctionUuid);
      expect(record.show.routes.some((route) => route.op_type === "Loading")).toBe(
        true,
      );
      expect(record.show.routes.some((route) => route.op_type === "Unloading")).toBe(
        true,
      );
      expect(record.show.trading.bid_measurement_type).toBe("PerRoute");
    }
  });

  it("статусы аукционов покрывают открытые и закрытые сценарии", () => {
    const statuses = seedRecords().map((record) => record.show.trading.status);
    expect(statuses).toContain("Auction");
    expect(statuses).toContain("Finished");
    expect(statuses).toContain("Planning");
    expect(statuses).toContain("Stopped");
    expect(statuses).toContain("Canceled");
  });

  it("ставки разрешены только у открытых статусов аукциона", () => {
    for (const record of seedRecords()) {
      const { status, can_set_bet } = record.show.trading;
      if (can_set_bet) {
        expect(["Planning", "Auction", "DeterminateWinner"]).toContain(status);
      }
    }
  });
});
