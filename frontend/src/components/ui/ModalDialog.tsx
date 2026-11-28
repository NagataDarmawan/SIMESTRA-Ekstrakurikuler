'use client';

import React, { useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function ModalDialog({
  isOpen,
  onClose,
  title,
  children,
}: ModalDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-admin-ink/15 bg-admin-surface p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-admin-ink/10 pb-3.5">
          <h2
            id="modal-dialog-title"
            className="text-base font-semibold text-admin-ink"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-admin-ink/55 transition hover:bg-admin-ink/5 hover:text-admin-ink"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}