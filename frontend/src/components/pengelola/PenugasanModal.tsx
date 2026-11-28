'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  AssignedEkskulItem,
  PengelolaItem,
  UpdatePenugasanPayload,
} from '@/types/pengelola.types';

interface PenugasanModalProps {
  targetUser: PengelolaItem | null;
  ekskulOptions: AssignedEkskulItem[];
  onClose: () => void;
  onSave: (item: PengelolaItem, payload: UpdatePenugasanPayload) => Promise<void>;
}

export default function PenugasanModal({
  targetUser,
  ekskulOptions,
  onClose,
  onSave,
}: PenugasanModalProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!targetUser) return;
    setErrorMessage('');
    setSelectedIds(targetUser.assigned_ekskul.map((e) => e.id));
  }, [targetUser]);

  if (!targetUser) return null;

  const toggleId = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      await onSave(targetUser, { ekskul_ids: selectedIds });
      onClose();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menyimpan penugasan ekstrakurikuler.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-admin-ink/40 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-admin-border bg-admin-surface p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-admin-border pb-4">
          <div>
            <h2 className="text-base font-semibold text-admin-ink">
              Atur Penugasan Ekstrakurikuler
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink-muted">
              Pengelola:{' '}
              <span className="font-medium text-admin-ink">{targetUser.nama}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-admin-ink-muted hover:bg-admin-surface-muted hover:text-admin-ink"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-xs text-status-danger-text">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-admin-border bg-admin-bg p-3">
            {ekskulOptions.length === 0 ? (
              <p className="text-xs text-admin-ink-muted">
                Belum ada ekstrakurikuler terdaftar.
              </p>
            ) : (
              ekskulOptions.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-admin-ink hover:bg-admin-surface"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleId(item.id)}
                    className="h-4 w-4 rounded border-admin-border accent-admin-ink"
                  />
                  <span>{item.nama}</span>
                </label>
              ))
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-admin-border pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Batal
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
              loadingText="Menyimpan..."
            >
              Simpan Penugasan
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}