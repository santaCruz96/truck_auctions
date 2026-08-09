import type { AuctionListRequest, AuctionType } from "@shared/api";

import { AUCTION_STATUS_TO_CODE } from "../model/enum-meta";
import type { AuctionFilters } from "../model/filters";

export function toIsoDateTime(dateStr: string, edge: "start" | "end"): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const hour = edge === "end" ? 23 : 0;
  const minute = edge === "end" ? 59 : 0;
  const date = new Date(year, month - 1, day, hour, minute, 0);

  const offsetMinutes = -date.getTimezoneOffset();
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(offsetMinutes);
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  );
}

function normalizeTrim(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function buildAuctionListRequest(
  filters: AuctionFilters,
): AuctionListRequest {
  const request: AuctionListRequest = {
    page: filters.page,
    per_page: filters.per_page,
  };

  const cargoNum = normalizeTrim(filters.cargo_num);
  if (cargoNum) request.cargo_num = cargoNum;

  if (filters.status.length > 0) {
    request.status = [...filters.status];
  }
  if (filters.statuses.length > 0) {
    request.statuses = filters.statuses.map((status) => AUCTION_STATUS_TO_CODE[status]);
  }
  const requestAucTypes = filters.auc_type.filter(
    (type): type is Exclude<AuctionType, "Unknown"> => type !== "Unknown",
  );
  if (requestAucTypes.length > 0) {
    request.auc_type = [...requestAucTypes];
  }

  const loadCity = normalizeTrim(filters.load_city);
  if (loadCity) request.load_city = loadCity;

  const unloadCity = normalizeTrim(filters.unload_city);
  if (unloadCity) request.unload_city = unloadCity;

  if (filters.load_date_from) {
    request.load_date_from = toIsoDateTime(filters.load_date_from, "start");
  }
  if (filters.load_date_to) {
    request.load_date_to = toIsoDateTime(filters.load_date_to, "end");
  }

  if (filters.is_available) request.is_available = true;
  if (filters.is_bidder) request.is_bidder = true;

  if (filters.current_price_from !== null) {
    request.current_price_from = filters.current_price_from;
  }
  if (filters.current_price_to !== null) {
    request.current_price_to = filters.current_price_to;
  }

  return request;
}
