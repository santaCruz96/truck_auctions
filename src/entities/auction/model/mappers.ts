import type {
  AuctionListItem,
  AuctionShowResponse,
  AuctionShowTrading,
  AuctionStatus,
  AuctionType,
  BidMeasurementType,
  TradingStatus,
} from "@shared/api";

export type PrimaryAction = "set-bet" | "change-bet" | "view-bets" | "disabled";

export interface AuctionCardVm {
  auctionUuid: string;
  cargoNum: string;
  aucType: AuctionType;
  auctionStatus: AuctionStatus;
  userStatus: TradingStatus;
  loadCity: string;
  loadDate: string;
  unloadCity: string;
  unloadDate: string;
  cargoName: string;
  cargoWeight: number | null;
  cargoVolume: number | null;
  bodyType: string;
  truckCount: number | null;
  currentPrice: number | null;
  startPrice: number | null;
  pricePerKm: number | null;
  bidMeasurement: BidMeasurementType | null;
  hasMyBet: boolean;
  myLastBet: number | null;
  isAvailable: boolean;
  isBidder: boolean;
  canSetBet: boolean;
  primaryAction: PrimaryAction;
}

export function resolvePrimaryAction(trading?: {
  can_set_bet?: boolean;
  is_bidder?: boolean;
  your?: { bet?: boolean } | null;
} | null): PrimaryAction {
  if (trading?.can_set_bet) {
    return trading.your?.bet ? "change-bet" : "set-bet";
  }
  return trading?.is_bidder ? "view-bets" : "disabled";
}

export function mapAuctionToCardVm(item: AuctionListItem): AuctionCardVm {
  const { route, main, trading } = item;
  return {
    auctionUuid: main?.order_uid ?? "",
    cargoNum: main?.cargo_num ?? "",
    aucType: main?.auc_type ?? "Unknown",
    auctionStatus: trading?.status ?? "Unknown",
    userStatus: trading?.status_mobile ?? "Unknown",
    loadCity: route?.load?.city ?? "—",
    loadDate: route?.load?.date ?? "",
    unloadCity: route?.unload?.city ?? "—",
    unloadDate: route?.unload?.date ?? "",
    cargoName: item.cargo?.name ?? "—",
    cargoWeight: item.cargo?.weight ?? null,
    cargoVolume: item.cargo?.volume ?? null,
    bodyType: item.cargo?.body_type ?? "",
    truckCount: item.cargo?.truck_count ?? null,
    currentPrice: trading?.price?.current ?? null,
    startPrice: trading?.price?.start ?? null,
    pricePerKm: main?.price_per_km ?? null,
    bidMeasurement: trading?.bid_measurement_type ?? null,
    hasMyBet: trading?.your?.bet ?? false,
    myLastBet: trading?.your?.last_bet ?? null,
    isAvailable: trading?.is_available ?? false,
    isBidder: trading?.is_bidder ?? false,
    canSetBet: trading?.can_set_bet ?? false,
    primaryAction: resolvePrimaryAction(trading),
  };
}

export interface DetailVm {
  auctionUuid: string;
  cargoNum: string;
  aucType: AuctionType;
  auctionStatus: AuctionStatus;
  userStatus: TradingStatus;
  bidMeasurement: BidMeasurementType;
  canSetBet: boolean;
  hideBetsHistory: boolean;
  hidePoints: boolean;
  noViewCargoPrice: boolean;
  hasMyBet: boolean;
  myLastBet: number | null;
  myWin: boolean;
  primaryAction: PrimaryAction;
}

export function mapAuctionShowToDetailVm(
  data: AuctionShowResponse,
  auctionUuid: string,
): DetailVm {
  const { trading } = data;
  return {
    auctionUuid,
    cargoNum: data.main.cargo_num ?? "",
    aucType: data.main.auc_type ?? "Unknown",
    auctionStatus: trading.status ?? "Unknown",
    userStatus: trading.status_mobile ?? "Unknown",
    bidMeasurement: trading.bid_measurement_type ?? "Unknown",
    canSetBet: trading.can_set_bet ?? false,
    hideBetsHistory:
      data.hide_bets_history ?? trading.hide_bets_history ?? false,
    hidePoints: trading.hide_points_address_and_contacts ?? false,
    noViewCargoPrice: trading.no_view_cargo_price ?? false,
    hasMyBet: trading.your?.bet ?? false,
    myLastBet: trading.your?.last_bet ?? null,
    myWin: trading.your?.win ?? false,
    primaryAction: resolvePrimaryAction(trading),
  };
}

export function myBetSummary(trading: AuctionShowTrading): {
  hasBet: boolean;
  lastBet: number | null;
} {
  return {
    hasBet: trading.your?.bet ?? false,
    lastBet: trading.your?.last_bet ?? null,
  };
}
