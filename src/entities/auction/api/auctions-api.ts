import type {
  AuctionListResponse,
  AuctionShowResponse,
  BetListResponse,
  SetBetRequest,
} from "@shared/api";
import { http } from "@shared/api";

import type { AuctionFilters } from "../model/filters";
import { buildAuctionListRequest } from "./request-builder";

export async function listAuctions(
  filters: AuctionFilters,
): Promise<AuctionListResponse> {
  return http.post<AuctionListResponse>("/auctions/list", {
    ...buildAuctionListRequest(filters),
  });
}

export async function getAuction(
  auctionUuid: string,
): Promise<AuctionShowResponse> {
  return http.get<AuctionShowResponse>(`/auctions/${auctionUuid}`);
}

export async function listBets(
  auctionUuid: string,
  all: boolean,
): Promise<BetListResponse> {
  return http.get<BetListResponse>(`/auctions/${auctionUuid}/bets`, { all });
}

export async function setBet(
  auctionUuid: string,
  price: number,
): Promise<void> {
  const body: SetBetRequest = { price };
  return http.post<void>(`/auctions/${auctionUuid}/bets`, body);
}
