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
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none"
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
              className="pointer-events-auto animate-toast-in flex items-center gap-3 rounded-2xl bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium text-[var(--ink-primary)] border border-[var(--border-hairline)] shadow-[var(--shadow-elevated)]"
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
                className="text-[var(--ink-subtle)] hover:text-[var(--ink-primary)] transition-colors p-1"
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
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#0B2E2D]/40 backdrop-blur-[3px] animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[var(--bg-surface)] p-6 border border-[var(--border-hairline)] shadow-[var(--shadow-elevated)] animate-sheet-enter">
            <h3 className="font-editorial text-xl font-medium text-[var(--ink-primary)]">
              {confirmState.options.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
              {confirmState.options.description}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleConfirmChoice(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--ink-body)] bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] transition-colors cursor-pointer"
              >
                {confirmState.options.cancelLabel || "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmChoice(true)}
                className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-all active:scale-[0.98] cursor-pointer ${
                  confirmState.options.destructive
                    ? "bg-[var(--status-danger)] hover:opacity-90"
                    : "bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)]"
                }`}
              >
                {confirmState.options.confirmLabel || "Confirm"}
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
