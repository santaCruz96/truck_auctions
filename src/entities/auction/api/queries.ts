import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type { AuctionFilters } from "../model/filters";
import { getAuction, listAuctions, listBets, setBet } from "./auctions-api";
import { auctionKeys } from "./query-keys";

interface SetBetVariables {
  auctionUuid: string;
  price: number;
}

export function useAuctionsList(filters: AuctionFilters) {
  return useQuery({
    queryKey: auctionKeys.list(filters),
    queryFn: () => listAuctions(filters),
    placeholderData: keepPreviousData,
  });
}

export function useAuction(auctionUuid: string) {
  return useQuery({
    queryKey: auctionKeys.detail(auctionUuid),
    queryFn: () => getAuction(auctionUuid),
  });
}

export function useAuctionBets(auctionUuid: string, all: boolean) {
  return useQuery({
    queryKey: auctionKeys.bets(auctionUuid),
    queryFn: () => listBets(auctionUuid, all),
  });
}

export function useSetBet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ auctionUuid, price }: SetBetVariables) =>
      setBet(auctionUuid, price),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: auctionKeys.all });
      void queryClient.refetchQueries({
        queryKey: auctionKeys.detail(variables.auctionUuid),
      });
      void queryClient.refetchQueries({
        queryKey: auctionKeys.bets(variables.auctionUuid),
      });
    },
  });
}
