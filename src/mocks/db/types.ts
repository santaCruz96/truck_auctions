import type { AuctionShowResponse, BetItem } from "@shared/api/types";

export interface AuctionRecord {
  auctionUuid: string;
  show: AuctionShowResponse;
  bets: BetItem[];
}
