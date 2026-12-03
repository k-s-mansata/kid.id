"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastType = "success" | "info" | "warning" | "error";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  showConfirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    options: ConfirmOptions;
    resolve: (val: boolean) => void;
  } | null>(null);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const showConfirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmState({ options, resolve });
    });
  }, []);

  const handleConfirmChoice = (accepted: boolean) => {
    if (confirmState) {
      confirmState.resolve(accepted);
      setConfirmState(null);
    }
  };

  return (
    <ToastContext.Provider value={{ showToast, showConfirm }}>
      {children}

      {/* Floating Toast Container */}
      <div
        aria-live="polite"
        className="no-print fixed top-[calc(env(safe-area-inset-top)+0.75rem)] left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none"
      >
        {toasts.map((toast) => {
          const Icon =
            toast.type === "success"
              ? CheckCircle2
              : toast.type === "error" || toast.type === "warning"
              ? AlertCircle
              : Info;
          const accent =
            toast.type === "success"
              ? "text-[var(--status-success)] bg-[var(--status-success-bg)]"
              : toast.type === "error"
              ? "text-[var(--status-danger)] bg-[var(--status-danger-bg)]"
              : toast.type === "warning"
              ? "text-[var(--status-warning)] bg-[var(--status-warning-bg)]"
              : "text-[var(--accent-primary)] bg-[var(--accent-soft)]";

          return (
            <div
              key={toast.id}
              className="pointer-events-auto animate-toast-in flex items-center gap-3 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-xl pl-3 pr-2 py-2.5 text-sm font-medium text-[var(--ink-primary)] ring-1 ring-[var(--border-hairline)] shadow-[var(--shadow-elevated)]"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${accent}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((t) => t.id !== toast.id))
                }
                className="h-8 w-8 inline-flex shrink-0 items-center justify-center rounded-full text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Confirmation Dialog */}
      {confirmState && (
        <div
          className="no-print fixed inset-0 z-[110] flex items-center justify-center p-5 bg-[rgba(6,34,33,0.45)] backdrop-blur-[2px] animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[360px] rounded-[26px] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] animate-dialog-enter">
            <h3 className="font-editorial text-[21px] leading-tight font-semibold text-[var(--ink-primary)]">
              {confirmState.options.title}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              {confirmState.options.description}
            </p>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleConfirmChoice(false)}
                className="btn-secondary h-12 rounded-2xl px-4 text-sm cursor-pointer"
              >
                {confirmState.options.cancelLabel || (document.documentElement.lang === "ru" ? "Отмена" : "Cancel")}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmChoice(true)}
                className={`h-12 rounded-2xl px-4 text-sm cursor-pointer ${
                  confirmState.options.destructive
                    ? "btn-coral"
                    : "btn-primary"
                }`}
              >
                {confirmState.options.confirmLabel || (document.documentElement.lang === "ru" ? "Подтвердить" : "Confirm")}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
