import type {
  AuctionShowTradingPrice,
  AuctionType,
} from "@shared/api";
import { formatMoney } from "@shared/lib/format";
import { z } from "zod";

const EPSILON = 1e-6;

export function buildSetBetSchema(
  price: AuctionShowTradingPrice | null | undefined,
) {
  const min = price?.min ?? null;
  const max = price?.max ?? null;
  const step = price?.step ?? null;
  const base = min ?? price?.start ?? null;

  return z.object({
    price: z
      .number({
        required_error: "Укажите цену ставки.",
        invalid_type_error: "Цена должна быть числом.",
      })
      .positive("Цена должна быть больше 0.")
      .refine((value) => min === null || value >= min, {
        message: `Минимальная цена — ${formatMoney(min)}.`,
      })
      .refine((value) => max === null || value <= max, {
        message: `Максимальная цена — ${formatMoney(max)}.`,
      })
      .refine(
        (value) => {
          if (step === null || step <= 0 || base === null) return true;
          const remainder = (value - base) % step;
          return (
            Math.abs(remainder) <= EPSILON ||
            Math.abs(remainder - step) <= EPSILON
          );
        },
        { message: `Шаг ставки — ${formatMoney(step)}.` },
      ),
  });
}

export type SetBetFormValues = z.infer<ReturnType<typeof buildSetBetSchema>>;

/** Подсказывает цену по умолчанию в зависимости от типа аукциона и настроек. */
export function suggestedPrice(
  price: AuctionShowTradingPrice | null | undefined,
  aucType: AuctionType,
): number | null {
  if (!price) return null;
  const { start, current, available, min, step } = price;

  switch (aucType) {
    case "Down":
      return available ?? null;
    case "Up":
      if (current != null && step != null && step > 0) {
        return current + step;
      }
      return min ?? current ?? start ?? null;
    case "FixPrice":
      return start ?? current ?? null;
    default:
      return current ?? start ?? min ?? null;
  }
}
