import type {
  AuctionListItem,
  AuctionListItemCargo,
  AuctionListItemTrading,
  AuctionShowTrading,
} from "@shared/api/types";
import type { AuctionRecord } from "./types";

function parseWeight(value: string | undefined): number {
  return value ? Number.parseFloat(value) || 0 : 0;
}

function toListMobileStatus(
  status: AuctionShowTrading["status_mobile"],
): AuctionListItemTrading["status_mobile"] {
  if (
    status === "OnPending" ||
    status === "ChoosingWinner" ||
    status === "Accepted"
  ) {
    return "NotParticipating";
  }
  return status;
}

function toListTrading(record: AuctionRecord): AuctionListItemTrading {
  const { trading } = record.show;
  const { price } = trading;
  return {
    status: trading.status,
    status_mobile: toListMobileStatus(trading.status_mobile),
    start_time: trading.start_time,
    stop_time: trading.stop_time,
    bid_measurement_type: trading.bid_measurement_type,
    can_set_bet: trading.can_set_bet,
    allow_counter_bets: trading.allow_counter_bets,
    hide_points_address_and_contacts: trading.hide_points_address_and_contacts,
    is_bidder: trading.is_bidder,
    is_available: trading.can_set_bet,
    is_accredited: false,
    is_favorite: false,
    price: price
      ? {
          start: price.start ?? undefined,
          current: price.current ?? undefined,
          current_no_vat: price.current_no_vat ?? undefined,
        }
      : null,
    your: trading.your
      ? { bet: trading.your.bet, last_bet: trading.your.last_bet ?? null }
      : null,
    red_bet_with_vat: trading.red_bet_with_vat,
    red_bet_no_vat: trading.red_bet_no_vat,
    is_last_bet_with_vat: trading.is_last_bet_with_vat ?? false,
  };
}

export function toAuctionListItem(record: AuctionRecord): AuctionListItem {
  const { show } = record;
  const loadingPoint = show.routes.find((route) => route.op_type === "Loading");
  const unloadingPoint = show.routes.find((route) => route.op_type === "Unloading");
  const loadCargo = loadingPoint?.cargo;
  const loadLocation = loadingPoint?.location;
  const unloadLocation = unloadingPoint?.location;

  const cargo: AuctionListItemCargo = {
    name: loadCargo?.name ?? "",
    weight: loadCargo ? parseWeight(loadCargo.weight) : 0,
    volume: loadCargo ? parseWeight(loadCargo.volume) : 0,
    body_type: show.cargo.body_type,
    truck_count: show.cargo.truck_count,
    is_cargo: true,
    is_international: show.cargo.is_international ?? undefined,
    containered: show.cargo.containered ?? undefined,
    incoterms: undefined,
    conics: show.cargo.conics ?? undefined,
    belts: show.cargo.belts ?? undefined,
    adr: show.cargo.adr ?? undefined,
    coupling: show.cargo.coupling ?? undefined,
    air_pass: show.cargo.air_pass ?? undefined,
    low_loader: show.cargo.low_loader ?? undefined,
    additional_load: show.cargo.additional_load ?? undefined,
    temp_from: show.cargo.temp_from ?? undefined,
    temp_to: show.cargo.temp_to ?? undefined,
    loading_types: show.cargo.loading_types,
    docs: show.cargo.docs,
    car: show.cargo.car
      ? {
          type: show.cargo.car.type,
          weight: show.cargo.car.weight ?? undefined,
          volume: show.cargo.car.volume ?? undefined,
          width: show.cargo.car.width ?? undefined,
          length: show.cargo.car.length ?? undefined,
          height: show.cargo.car.height ?? undefined,
        }
      : null,
  };

  return {
    main: {
      id: show.main.id,
      cargo_num: show.main.cargo_num,
      cargo_date: show.main.cargo_date,
      auc_type: show.main.auc_type,
      order_uid: record.auctionUuid,
      created_at: show.main.created_at,
      priority_sort: 0,
      is_assembly: false,
      price_per_km: show.trading.price?.price_per_km ?? null,
    },
    organizer: {
      subscriber_id: show.organizer.subscriber_id,
      organization_id: show.organizer.organization_id,
      organization_name: show.organizer.organization_name,
      organization_inn: show.organizer.organization_inn,
      organization_kpp: show.organizer.organization_kpp,
      is_hide_organization: false,
    },
    route: {
      load: loadLocation
        ? {
            city: loadLocation.city_name,
            address: loadLocation.loading_address,
            date: loadingPoint?.start_date ?? "",
            city_gc_id: loadLocation.city_gc_id,
            points_count: 1,
          }
        : undefined,
      unload: unloadLocation
        ? {
            city: unloadLocation.city_name,
            address: unloadLocation.loading_address,
            date: unloadingPoint?.start_date ?? "",
            city_gc_id: unloadLocation.city_gc_id,
            points_count: 1,
          }
        : undefined,
    },
    cargo,
    trading: toListTrading(record),
    payment: {
      form: show.payment.form,
      currency_code: show.payment.currency_code,
      consignor: undefined,
      consignee: undefined,
    },
  };
}
