import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo } from "react";

import {
  AuctionCard,
  mapAuctionToCardVm,
  useAuctionsList,
  type AuctionFilters,
} from "@entities/auction";
import {
  FiltersPanel,
  parseSearchParams,
  type AuctionFiltersSearch,
} from "@features/auction-filters";
import { ApiError } from "@shared/api";
import { EmptyState } from "@shared/ui/empty-state";
import { ErrorState } from "@shared/ui/error-state";
import { Pagination } from "@shared/ui/pagination";
import { Skeleton } from "@shared/ui/skeleton";

import styles from "./auction-list-page.module.css";

const DEFAULT_SEARCH: AuctionFiltersSearch = parseSearchParams({});

function getErrorMessage(error: unknown): string | undefined {
  if (error instanceof ApiError) {
    return error.problem?.message ?? error.message;
  }
  return error instanceof Error ? error.message : undefined;
}

function CardSkeleton() {
  return (
    <div className="card auction-card" aria-hidden="true">
      <Skeleton style={{ height: 16, width: "55%" }} />
      <Skeleton style={{ height: 12, width: "38%" }} />
      <Skeleton style={{ height: 46, width: "100%" }} />
      <Skeleton style={{ height: 14, width: "75%" }} />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className={styles.grid} aria-hidden="true">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );
}

export function AuctionListPage() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate();

  const filters = useMemo<AuctionFilters>(() => search, [search]);
  const { data, isPending, isFetching, isError, error, refetch } =
    useAuctionsList(filters);

  const updateSearch = useCallback(
    (next: AuctionFiltersSearch) => {
      void navigate({ to: "/", replace: true, search: next });
    },
    [navigate],
  );

  const resetFilters = useCallback(() => {
    void navigate({ to: "/", replace: true, search: DEFAULT_SEARCH });
  }, [navigate]);

  const items = useMemo(
    () => data?.data?.map(mapAuctionToCardVm) ?? [],
    [data],
  );
  const meta = data?.meta;
  const hasActiveFilters =
    search.cargo_num !== "" ||
    search.status.length > 0 ||
    search.statuses.length > 0 ||
    search.auc_type.length > 0 ||
    search.load_city !== "" ||
    search.unload_city !== "" ||
    search.load_date_from !== "" ||
    search.load_date_to !== "" ||
    search.is_available ||
    search.is_bidder ||
    search.current_price_from !== null ||
    search.current_price_to !== null;

  return (
    <section>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <span className={styles.titleMark} aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="3" cy="3" r="2" fill="currentColor" />
              <circle cx="13" cy="13" r="2" fill="currentColor" />
              <path
                d="M5.5 5.5L10.5 10.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="2 2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          Заявки
        </h1>
        {meta ? (
          <span className={styles.count}>
            Найдено <b>{meta.total ?? 0}</b>
          </span>
        ) : null}
      </div>

      <div className={styles.filters}>
        <FiltersPanel
          value={search}
          onChange={updateSearch}
          onReset={resetFilters}
        />
      </div>

      {isPending ? <ListSkeleton /> : null}

      {isError ? (
        <ErrorState
          title="Не удалось загрузить список заявок"
          message={getErrorMessage(error)}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : null}

      {!isPending && !isError && items.length === 0 ? (
        <EmptyState
          title="Ничего не найдено"
          description={
            hasActiveFilters
              ? "Попробуйте изменить или сбросить фильтры."
              : "Заявок пока нет."
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={resetFilters}
              >
                Сбросить фильтры
              </button>
            ) : undefined
          }
        />
      ) : null}

      {!isPending && !isError && items.length > 0 ? (
        <>
          <div
            className={`${styles.grid}${isFetching ? ` ${styles["grid--refetching"]}` : ""}`}
          >
            {items.map((vm) => (
              <AuctionCard key={vm.auctionUuid} vm={vm} />
            ))}
          </div>

          {meta && meta.last_page && meta.last_page > 1 ? (
            <Pagination
              page={search.page}
              lastPage={meta.last_page}
              onPageChange={(page) => updateSearch({ ...search, page })}
            />
          ) : null}
        </>
      ) : null}
    </section>
  );
}
