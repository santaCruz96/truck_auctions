import type { AuctionStatus, AuctionType, TradingStatus } from "@shared/api";

export interface AuctionFilters {
  page: number;
  per_page: number;
  cargo_num: string;
  /** Торговые статусы пользователя (строковые значения из API) */
  status: TradingStatus[];
  /** Статусы аукциона (1-7; Canceled недоступен как фильтр) */
  statuses: AuctionStatus[];
  auc_type: AuctionType[];
  load_city: string;
  unload_city: string;
  load_date_from: string;
  load_date_to: string;
  is_available: boolean;
  is_bidder: boolean;
  current_price_from: number | null;
  current_price_to: number | null;
}

export const DEFAULT_AUCTION_FILTERS: AuctionFilters = {
  page: 1,
  per_page: 9,
  cargo_num: "",
  status: [],
  statuses: [],
  auc_type: [],
  load_city: "",
  unload_city: "",
  load_date_from: "",
  load_date_to: "",
  is_available: false,
  is_bidder: false,
  current_price_from: null,
  current_price_to: null,
};
