import { cn } from "@shared/lib/cn";

interface PaginationProps {
  page: number;
  lastPage: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const WINDOW = 2;

function getPageItems(page: number, lastPage: number): Array<number | "…"> {
  const pages = new Set<number>([1, lastPage]);
  for (let offset = -WINDOW; offset <= WINDOW; offset += 1) {
    const candidate = page + offset;
    if (candidate >= 1 && candidate <= lastPage) pages.add(candidate);
  }
  const sorted = [...pages].sort((a, b) => a - b);

  const items: Array<number | "…"> = [];
  let previous = 0;
  sorted.forEach((item) => {
    if (item - previous > 1) items.push("…");
    items.push(item);
    previous = item;
  });
  return items;
}

export function Pagination({ page, lastPage, onPageChange, className }: PaginationProps) {
  if (lastPage <= 1) return null;

  const items = getPageItems(page, lastPage);

  return (
    <nav className={cn("pagination", className)} aria-label="Пагинация">
      <button
        type="button"
        className="pagination__control"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        ← Назад
      </button>
      <div className="pagination__pages">
        {items.map((item, index) =>
          item === "…" ? (
            <span key={`gap-${index}`} className="pagination__gap">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={cn(
                "pagination__page",
                item === page && "pagination__page--active",
              )}
              aria-current={item === page ? "page" : undefined}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          ),
        )}
      </div>
      <button
        type="button"
        className="pagination__control"
        disabled={page >= lastPage}
        onClick={() => onPageChange(page + 1)}
      >
        Вперёд →
      </button>
    </nav>
  );
}
