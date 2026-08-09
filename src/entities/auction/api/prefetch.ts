import { queryClient } from "@shared/api";

import { getAuction } from "./auctions-api";
import { auctionKeys } from "./query-keys";

export function prefetchAuction(auctionUuid: string): void {
  void queryClient.prefetchQuery({
    queryKey: auctionKeys.detail(auctionUuid),
    queryFn: () => getAuction(auctionUuid),
    staleTime: 30_000,
  });
}
