'use client';

import React, { useEffect } from 'react';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export interface ToastData {
  type: 'success' | 'error';
  message: string;
}

interface ToastNotificationProps {
  toast: ToastData | null;
  onClose: () => void;
  duration?: number;
}

export default function ToastNotification({
  toast,
  onClose,
  duration = 4000,
}: ToastNotificationProps) {
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [toast, duration, onClose]);

  if (!toast) return null;

  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 left-1/2 z-50 w-full max-w-md -translate-x-1/2 px-4"
    >
      <div
        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg backdrop-blur-xs transition ${
          isSuccess
            ? 'border-status-success-border bg-status-success-bg text-status-success-text'
            : 'border-status-danger-border bg-status-danger-bg text-status-danger-text'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {isSuccess ? (
            <CheckCircleIcon className="h-4 w-4 shrink-0" />
          ) : (
            <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="rounded-lg p-1 opacity-75 transition hover:opacity-100"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}