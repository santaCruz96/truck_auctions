import type { AuctionFilters } from "../model/filters";

export const auctionKeys = {
  all: ["auctions"] as const,
  list: (filters: AuctionFilters) => [...auctionKeys.all, "list", filters] as const,
  detail: (auctionUuid: string) => [...auctionKeys.all, "detail", auctionUuid] as const,
  bets: (auctionUuid: string) => [...auctionKeys.all, "bets", auctionUuid] as const,
};
