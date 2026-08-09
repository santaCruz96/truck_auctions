import { EmptyState } from "@shared/ui/empty-state/EmptyState.component";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      title={title ?? "Не удалось загрузить данные"}
      description={message}
      action={
        onRetry ? (
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            Повторить
          </button>
        ) : undefined
      }
    />
  );
}
