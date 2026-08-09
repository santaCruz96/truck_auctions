import {
  getAuctionStatusLabel,
  getAuctionTypeLabel,
  getTradingStatusLabel,
} from "@entities/auction";
import { CITY_DICTIONARY } from "@entities/city";
import { DebouncedInput } from "@shared/ui/input";
import { FormField } from "@shared/ui/field";

import {
  AUCTION_STATUS_FILTER_OPTIONS,
  AUCTION_TYPE_FILTER_OPTIONS,
  TRADING_STATUS_FILTER_OPTIONS,
} from "../model/search-params";
import type { AuctionFiltersSearch } from "../model/search-params";
import styles from "./filters-panel.module.css";
import { MultiToggle } from "./MultiToggle.component";

interface FiltersPanelProps {
  value: AuctionFiltersSearch;
  onChange: (next: AuctionFiltersSearch) => void;
  onReset?: () => void;
}

export function FiltersPanel({ value, onChange, onReset }: FiltersPanelProps) {
  const update = (patch: Partial<AuctionFiltersSearch>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <div className={styles.filters}>
      <div className={styles.filters__grid}>
        <FormField label="Номер заявки" htmlFor="filter-cargo-num">
          <DebouncedInput
            id="filter-cargo-num"
            value={value.cargo_num}
            placeholder="Например, 00000001059"
            onCommit={(cargoNum) => update({ cargo_num: cargoNum, page: 1 })}
          />
        </FormField>

        <FormField label="Статус аукциона">
          <MultiToggle
            ariaLabel="Статус аукциона"
            options={AUCTION_STATUS_FILTER_OPTIONS.map((status) => ({
              value: status,
              label: getAuctionStatusLabel(status),
            }))}
            value={value.statuses}
            onChange={(statuses) => update({ statuses, page: 1 })}
          />
        </FormField>

        <FormField label="Моё участие">
          <MultiToggle
            ariaLabel="Моё участие"
            options={TRADING_STATUS_FILTER_OPTIONS.map((status) => ({
              value: status,
              label: getTradingStatusLabel(status),
            }))}
            value={value.status}
            onChange={(status) => update({ status, page: 1 })}
          />
        </FormField>

        <FormField label="Тип аукциона">
          <MultiToggle
            ariaLabel="Тип аукциона"
            options={AUCTION_TYPE_FILTER_OPTIONS.map((type) => ({
              value: type,
              label: getAuctionTypeLabel(type),
            }))}
            value={value.auc_type}
            onChange={(auc_type) => update({ auc_type, page: 1 })}
          />
        </FormField>

        <FormField label="Город погрузки" htmlFor="filter-load-city">
          <DebouncedInput
            id="filter-load-city"
            value={value.load_city}
            placeholder="Из мок-словаря городов"
            list="mock-cities"
            onCommit={(loadCity) => update({ load_city: loadCity, page: 1 })}
          />
        </FormField>

        <FormField label="Город выгрузки" htmlFor="filter-unload-city">
          <DebouncedInput
            id="filter-unload-city"
            value={value.unload_city}
            placeholder="Из мок-словаря городов"
            list="mock-cities"
            onCommit={(unloadCity) => update({ unload_city: unloadCity, page: 1 })}
          />
        </FormField>

        <FormField label="Погрузка от" htmlFor="filter-load-from">
          <input
            id="filter-load-from"
            type="date"
            className="input"
            value={value.load_date_from}
            onChange={(event) =>
              update({ load_date_from: event.target.value, page: 1 })
            }
          />
        </FormField>

        <FormField label="Погрузка до" htmlFor="filter-load-to">
          <input
            id="filter-load-to"
            type="date"
            className="input"
            value={value.load_date_to}
            onChange={(event) =>
              update({ load_date_to: event.target.value, page: 1 })
            }
          />
        </FormField>

        <FormField label="Цена от, ₽" htmlFor="filter-price-from">
          <DebouncedInput
            id="filter-price-from"
            type="number"
            value={value.current_price_from?.toString() ?? ""}
            placeholder="10000"
            onCommit={(raw) => {
              const currentPriceFrom = raw === "" ? null : Number(raw);
              update({ current_price_from: currentPriceFrom, page: 1 });
            }}
          />
        </FormField>

        <FormField label="Цена до, ₽" htmlFor="filter-price-to">
          <DebouncedInput
            id="filter-price-to"
            type="number"
            value={value.current_price_to?.toString() ?? ""}
            placeholder="120000"
            onCommit={(raw) => {
              const currentPriceTo = raw === "" ? null : Number(raw);
              update({ current_price_to: currentPriceTo, page: 1 });
            }}
          />
        </FormField>

        <div className={styles.filters__checks}>
          <label className="checkbox" htmlFor="filter-is-available">
            <input
              id="filter-is-available"
              type="checkbox"
              checked={value.is_available}
              onChange={(event) =>
                update({ is_available: event.target.checked, page: 1 })
              }
            />
            Только доступные для ставки
          </label>
          <label className="checkbox" htmlFor="filter-is-bidder">
            <input
              id="filter-is-bidder"
              type="checkbox"
              checked={value.is_bidder}
              onChange={(event) =>
                update({ is_bidder: event.target.checked, page: 1 })
              }
            />
            Только где я участвовал
          </label>
        </div>
      </div>

      <div className={styles.filters__actions}>
        {onReset ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>
            Сбросить фильтры
          </button>
        ) : null}
      </div>

      <datalist id="mock-cities">
        {CITY_DICTIONARY.map((city) => (
          <option key={city.name} value={city.name}>
            {city.region}
          </option>
        ))}
      </datalist>
    </div>
  );
}
