import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";

import type { AuctionShowResponse } from "@shared/api";
import { ApiError, isValidationProblem } from "@shared/api";
import { formatMoney } from "@shared/lib/format";
import { Button } from "@shared/ui/button";
import { FormField } from "@shared/ui/field";
import { KeyValue } from "@shared/ui/key-value";
import { toast } from "@shared/ui/toast";

import { getBidMeasurementLabel, useSetBet } from "@entities/auction";

import { useBetDraftStore } from "../model/bet-draft.store";
import {
  buildSetBetSchema,
  suggestedPrice,
  type SetBetFormValues,
} from "../model/set-bet-schema";
import styles from "./bet-form.module.css";

interface BetFormProps {
  auctionUuid: string;
  auction: AuctionShowResponse;
  onSuccess?: () => void;
}

export function BetForm({ auctionUuid, auction, onSuccess }: BetFormProps) {
  const setDraft = useBetDraftStore((state) => state.setDraft);

  const schema = useMemo(
    () => buildSetBetSchema(auction.trading.price),
    [auction.trading.price],
  );

  const defaultPrice = useMemo(() => {
    return (
      useBetDraftStore.getState().getDraft(auctionUuid) ??
      suggestedPrice(auction.trading.price, auction.main.auc_type ?? "Unknown")
    );
  }, [auctionUuid, auction.main.auc_type, auction.trading.price]);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SetBetFormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { price: defaultPrice ?? undefined },
  });

  const watchedPrice = useWatch({ control, name: "price" });
  const setBet = useSetBet();

  const onSubmit = handleSubmit(async (values) => {
    try {
      await setBet.mutateAsync({ auctionUuid, price: values.price });
      setDraft(auctionUuid, null);
      toast.success("Ставка принята", `Ваша ставка: ${formatMoney(values.price)}`);
      onSuccess?.();
    } catch (error) {
      if (error instanceof ApiError && isValidationProblem(error.problem)) {
        const fieldError = error.problem.errors[0];
        if (fieldError) {
          setError("price", { message: fieldError.message });
        }
        toast.error(error.problem.title, error.problem.message);
        return;
      }
      toast.error(
        "Не удалось отправить ставку",
        error instanceof Error ? error.message : undefined,
      );
    }
  });

  if (!auction.trading.can_set_bet) {
    return (
      <div className="card section">
        <div className="section__body">
          <p className="text-secondary">
            Ставки в этом аукционе закрыты. Участие завершено или торги ещё не
            открыты.
          </p>
        </div>
      </div>
    );
  }

  const { price } = auction.trading;
  const measurement = getBidMeasurementLabel(auction.trading.bid_measurement_type);
  const priceWithoutVat =
    typeof watchedPrice === "number" && Number.isFinite(watchedPrice)
      ? watchedPrice / 1.2
      : null;

  return (
    <div className={styles.wrap}>
      <div className="card section">
        <div className="section__header">
          <h3 className="section__title">Параметры торгов</h3>
        </div>
        <div className="section__body">
          <dl className={styles.hints}>
            <KeyValue label="Текущая цена">
              {formatMoney(price?.current)} {measurement}
            </KeyValue>
            {price?.available !== null && price?.available !== undefined ? (
              <KeyValue label="Доступная цена">
                {formatMoney(price.available)} {measurement}
              </KeyValue>
            ) : null}
            {price?.min !== null && price?.min !== undefined ? (
              <KeyValue label="Минимум">{formatMoney(price.min)}</KeyValue>
            ) : null}
            {price?.max !== null && price?.max !== undefined ? (
              <KeyValue label="Максимум">{formatMoney(price.max)}</KeyValue>
            ) : null}
            {price?.step !== null && price?.step !== undefined ? (
              <KeyValue label="Шаг ставки">{formatMoney(price.step)}</KeyValue>
            ) : null}
            <KeyValue label="Ед. измерения">{measurement || "—"}</KeyValue>
          </dl>
        </div>
      </div>

      <form className="card section" onSubmit={onSubmit} noValidate>
        <div className="section__header">
          <h3 className="section__title">
            {auction.trading.your?.bet ? "Изменить ставку" : "Сделать ставку"}
          </h3>
        </div>
        <div className="section__body">
          <FormField
            label="Ваша ставка"
            htmlFor="bet-price"
            required
            error={errors.price?.message}
            hint={
              price?.step
                ? `Шаг — ${formatMoney(price.step)}. Введите сумму, кратную шагу.`
                : undefined
            }
          >
            <input
              id="bet-price"
              type="number"
              inputMode="numeric"
              step="any"
              min={price?.min ?? undefined}
              max={price?.max ?? undefined}
              placeholder="Например, 25000"
              className={`input ${styles.priceField}`}
              {...register("price", { valueAsNumber: true })}
            />
          </FormField>

          <div className={styles.preview}>
            {priceWithoutVat !== null ? (
              <>
                Без НДС: <b>{formatMoney(priceWithoutVat)}</b>
              </>
            ) : (
              <span className="text-muted">Цена без НДС появится после ввода суммы</span>
            )}
          </div>

          <div className={styles.submit}>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "Отправка…" : "Отправить ставку"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
