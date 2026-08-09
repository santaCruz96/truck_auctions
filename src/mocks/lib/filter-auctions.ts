import type {
  AuctionListMeta,
  AuctionListItem,
  AuctionListRequest,
} from "@shared/api/types";

import { auctionStatusFromCode } from "@entities/auction/model/enum-meta";

const DEFAULT_PER_PAGE = 10;
const MAX_PER_PAGE = 100;

interface FilteredResult {
  items: AuctionListItem[];
  meta: AuctionListMeta;
}

function normalizeToLowerCase(value: string): string {
  return value.trim().toLowerCase();
}

function isInPriceRange(
  current: number | null | undefined,
  from: number | null | undefined,
  to: number | null | undefined,
): boolean {
  if (current === null || current === undefined) return false;
  if (from !== null && from !== undefined && current < from) return false;
  if (to !== null && to !== undefined && current > to) return false;
  return true;
}

function matchesDateRange(
  value: string | undefined,
  from: string | null | undefined,
  to: string | null | undefined,
): boolean {
  if (!value) return false;
  const date = new Date(value).getTime();
  if (Number.isNaN(date)) return true;
  if (from && new Date(from).getTime() > date) return false;
  if (to && new Date(to).getTime() < date) return false;
  return true;
}

export function filterAuctions(
  items: AuctionListItem[],
  request: AuctionListRequest,
): FilteredResult {
  const filtered = items.filter((item) => {
    if (request.cargo_num) {
      const needle = normalizeToLowerCase(request.cargo_num);
      if (!item.main?.cargo_num?.toLowerCase().includes(needle)) return false;
    }

    if (request.status && request.status.length > 0) {
      if (!request.status.includes(item.trading?.status_mobile ?? "Unknown")) {
        return false;
      }
    }

    if (request.statuses && request.statuses.length > 0) {
      const requested = request.statuses.map(auctionStatusFromCode);
      if (!requested.includes(item.trading?.status ?? "Unknown")) return false;
    }

    if (request.auc_type && request.auc_type.length > 0) {
      const aucType = item.main?.auc_type;
      if (
        aucType &&
        aucType !== "Unknown" &&
        !request.auc_type.includes(aucType)
      ) {
        return false;
      }
    }

    if (request.load_city) {
      const needle = normalizeToLowerCase(request.load_city);
      if (!item.route?.load?.city?.toLowerCase().includes(needle)) return false;
    }

    if (request.unload_city) {
      const needle = normalizeToLowerCase(request.unload_city);
      if (!item.route?.unload?.city?.toLowerCase().includes(needle)) return false;
    }

    if (request.load_date_from || request.load_date_to) {
      if (
        !matchesDateRange(
          item.route?.load?.date,
          request.load_date_from,
          request.load_date_to,
        )
      ) {
        return false;
      }
    }

    if (request.is_available && !item.trading?.is_available) return false;
    if (request.is_bidder && !item.trading?.is_bidder) return false;

    if (!isInPriceRange(
      item.trading?.price?.current,
      request.current_price_from,
      request.current_price_to,
    )) {
      return false;
    }

    return true;
  });

  const total = filtered.length;
  const perPage = Math.min(Math.max(request.per_page ?? DEFAULT_PER_PAGE, 1), MAX_PER_PAGE);
  const lastPage = Math.max(Math.ceil(total / perPage), 1);
  const page = Math.min(Math.max(request.page ?? 1, 1), lastPage);

  const sorted = [...filtered].sort((a, b) => {
    const aTime = new Date(a.main?.created_at ?? 0).getTime();
    const bTime = new Date(b.main?.created_at ?? 0).getTime();
    const delta = bTime - aTime;
    return request.is_oldest ? -delta : delta;
  });

  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  return {
    items: sorted.slice((page - 1) * perPage, page * perPage),
    meta: {
      current_page: page,
      from,
      last_page: lastPage,
      per_page: perPage,
      to,
      total,
    },
  };
}
