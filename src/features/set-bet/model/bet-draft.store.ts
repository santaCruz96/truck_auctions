import { create } from "zustand";

interface BetDraftState {
  priceByAuction: Record<string, number>;
  setDraft: (auctionUuid: string, price: number | null) => void;
  getDraft: (auctionUuid: string) => number | null;
}

export const useBetDraftStore = create<BetDraftState>((set, get) => ({
  priceByAuction: {},
  setDraft: (auctionUuid, price) =>
    set((state) => {
      const next = { ...state.priceByAuction };
      if (price === null) {
        delete next[auctionUuid];
      } else {
        next[auctionUuid] = price;
      }
      return { priceByAuction: next };
    }),
  getDraft: (auctionUuid) => get().priceByAuction[auctionUuid] ?? null,
}));
