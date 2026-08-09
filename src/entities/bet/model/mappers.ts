import type { BetItem } from "@shared/api";
import { CURRENT_USER } from "@shared/config";

export interface BetVm {
  id: number;
  createdAt: string;
  carrierName: string;
  carrierInn: string;
  contactName: string;
  contactPhone: string;
  priceWithVat: number | null;
  priceNoVat: number | null;
  place: number | null;
  isWin: boolean;
  isRejected: boolean;
  isCounter: boolean;
  cancelReason: string;
  isMine: boolean;
}

export function isCancelledBet(bet: BetItem): boolean {
  return bet.is_rejected || (bet.cancel_reason ?? "").trim().length > 0;
}

export function mapBetToVm(bet: BetItem): BetVm {
  return {
    id: bet.id ?? 0,
    createdAt: bet.created_at ?? "",
    carrierName: bet.organization_name || bet.contact_name || "Без имени",
    carrierInn: bet.organization_inn ?? "",
    contactName: bet.contact_name ?? "",
    contactPhone: bet.contact_phone ?? "",
    priceWithVat: bet.price_with_vat ?? null,
    priceNoVat: bet.price_no_vat ?? null,
    place: bet.place ?? null,
    isWin: bet.is_win ?? false,
    isRejected: bet.is_rejected ?? false,
    isCounter: bet.is_counter ?? false,
    cancelReason: bet.cancel_reason ?? "",
    isMine: bet.organization_id === CURRENT_USER.organizationId,
  };
}

export function mapBetsToVm(bets: BetItem[]): BetVm[] {
  return bets.map(mapBetToVm);
}

export function countParticipants(bets: BetItem[]): number {
  return new Set(
    bets.filter((bet) => !isCancelledBet(bet)).map((bet) => bet.organization_id),
  ).size;
}
