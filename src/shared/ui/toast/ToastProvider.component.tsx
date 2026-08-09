import { useToastStore } from "./toast.store";

const TONE_ICONS: Record<string, string> = {
  success: "✓",
  error: "✕",
  info: "i",
};

export function ToastProvider() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((item) => (
        <div
          key={item.id}
          className={`toast toast--${item.tone}`}
          role={item.tone === "error" ? "alert" : "status"}
        >
          <span className="toast__icon" aria-hidden="true">
            {TONE_ICONS[item.tone]}
          </span>
          <div className="toast__content">
            <p className="toast__title">{item.title}</p>
            {item.message ? <p className="toast__message">{item.message}</p> : null}
          </div>
          <button
            type="button"
            className="toast__close"
            aria-label="Закрыть уведомление"
            onClick={() => dismiss(item.id)}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
