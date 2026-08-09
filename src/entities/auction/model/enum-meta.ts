import type {
  AuctionStatus,
  AuctionType,
  BidMeasurementType,
  TradingStatus,
} from "@shared/api";

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  Planning: "Планирование",
  Auction: "Торги идут",
  DeterminateWinner: "Определение победителя",
  WaitDeal: "Ожидание сделки",
  InProgress: "В работе",
  Finished: "Завершён",
  Stopped: "Остановлен",
  Canceled: "Отменён",
  Unknown: "Неизвестный статус",
};

export const AUCTION_STATUS_TO_CODE: Record<AuctionStatus, number> = {
  Planning: 1,
  Auction: 2,
  DeterminateWinner: 3,
  WaitDeal: 4,
  InProgress: 5,
  Finished: 6,
  Stopped: 7,
  Canceled: 8,
  Unknown: 0,
};

const AUCTION_STATUS_BY_CODE: Record<number, AuctionStatus> = Object.fromEntries(
  Object.entries(AUCTION_STATUS_TO_CODE).map(([key, value]) => [value, key as AuctionStatus]),
);

export function auctionStatusFromCode(code: number): AuctionStatus {
  return AUCTION_STATUS_BY_CODE[code] ?? "Unknown";
}

export const AUCTION_TYPE_LABELS: Record<AuctionType, string> = {
  Request: "Заявочный",
  Up: "На повышение",
  Down: "На понижение",
  FixPrice: "Фикс. цена",
  Unknown: "Неизвестный тип",
};

export const TRADING_STATUS_LABELS: Record<TradingStatus, string> = {
  NotParticipating: "Не участвую",
  Leading: "Вы лидируете",
  Losing: "Вас перебили",
  OnPending: "Ожидает решения",
  Confirmed: "Подтверждён",
  ChoosingWinner: "Выбор победителя",
  Winner: "Вы победили",
  Accepted: "Принят",
  Unknown: "Неизвестный статус",
};

export const BID_MEASUREMENT_LABELS: Record<BidMeasurementType, string> = {
  PerRoute: "за рейс",
  PerKm: "за км",
  Unknown: "",
};

export function getAuctionStatusLabel(status: AuctionStatus): string {
  return AUCTION_STATUS_LABELS[status] ?? status;
}

export function getAuctionTypeLabel(type: AuctionType): string {
  return AUCTION_TYPE_LABELS[type] ?? type;
}

export function getTradingStatusLabel(status: TradingStatus): string {
  return TRADING_STATUS_LABELS[status] ?? status;
}

export function getBidMeasurementLabel(
  measurement: BidMeasurementType | null | undefined,
): string {
  if (!measurement) return "";
  return BID_MEASUREMENT_LABELS[measurement] ?? "";
}
