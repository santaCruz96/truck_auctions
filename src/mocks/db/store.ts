import { applyBet, recomputeBets } from "../lib/bet-engine";
import { toAuctionListItem } from "./list-item";
import { seedRecords } from "./seed-data";
import type { AuctionRecord } from "./types";

let records: AuctionRecord[] = [];
let nextBetId = 100000;

function init(): AuctionRecord[] {
  const seeded = seedRecords();
  for (const record of seeded) {
    record.bets = recomputeBets(record.bets, record.show.main.auc_type ?? "Unknown");
  }
  return seeded;
}

export const auctionsDb = {
  reset(): void {
    records = init();
    nextBetId = 100000;
  },

  list(): AuctionRecord[] {
    return records;
  },

  find(auctionUuid: string): AuctionRecord | null {
    return records.find((record) => record.auctionUuid === auctionUuid) ?? null;
  },

  addBet(auctionUuid: string, price: number): AuctionRecord | null {
    const record = records.find((item) => item.auctionUuid === auctionUuid);
    if (!record) return null;
    applyBet(record, price, () => nextBetId++);
    return record;
  },
};

auctionsDb.reset();

export { toAuctionListItem };
