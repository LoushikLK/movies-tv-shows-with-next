import React, { createContext, useCallback, useContext, useState } from "react";
import {
  CheckCircleOutlined,
  Close,
  ErrorOutlined,
  InfoOutlined,
  WarningAmberOutlined,
} from "@mui/icons-material";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, "title" | "variant">> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; iconColor: string; icon: React.ReactNode }
> = {
  success: {
    border: "border-teal-500/40",
    iconColor: "text-teal-400",
    icon: <CheckCircleOutlined fontSize="small" />,
  },
  error: {
    border: "border-red-500/40",
    iconColor: "text-red-400",
    icon: <ErrorOutlined fontSize="small" />,
  },
  info: {
    border: "border-sky-500/40",
    iconColor: "text-sky-400",
    icon: <InfoOutlined fontSize="small" />,
  },
  warning: {
    border: "border-amber-500/40",
    iconColor: "text-amber-400",
    icon: <WarningAmberOutlined fontSize="small" />,
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, variant = "info", durationMs = 3500 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);

      if (durationMs > 0) {
        setTimeout(() => {
          dismiss(id);
        }, durationMs);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-24 lg:bottom-4 right-0 left-0 sm:left-auto sm:right-4 z-[120] mx-auto sm:mx-0 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const style = VARIANT_STYLES[item.variant];
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border ${style.border} glass-panel p-4 shadow-2xl transition-all duration-300`}
            >
              <span className={`mt-0.5 shrink-0 ${style.iconColor}`}>
                {style.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </p>
                {item.description && (
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Close sx={{ fontSize: 16 }} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
