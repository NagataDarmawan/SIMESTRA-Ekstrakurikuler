'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  AssignedEkskulItem,
  CreatePengelolaPayload,
  PengelolaItem,
  UpdatePengelolaPayload,
} from '@/types/pengelola.types';

interface PengelolaFormModalProps {
  isOpen: boolean;
  editingUser: PengelolaItem | null;
  ekskulOptions: AssignedEkskulItem[];
  onClose: () => void;
  onCreate: (payload: CreatePengelolaPayload) => Promise<void>;
  onUpdate: (
    item: PengelolaItem,
    payload: UpdatePengelolaPayload & { ekskul_ids: number[] }
  ) => Promise<void>;
}

export default function PengelolaFormModal({
  isOpen,
  editingUser,
  ekskulOptions,
  onClose,
  onCreate,
  onUpdate,
}: PengelolaFormModalProps) {
  const isEdit = Boolean(editingUser);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedEkskulIds, setSelectedEkskulIds] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setFieldErrors({});
    setShowPassword(false);

    if (editingUser) {
      setNama(editingUser.nama);
      setEmail(editingUser.email);
      setPassword('');
      setSelectedEkskulIds(editingUser.assigned_ekskul.map((e) => e.id));
    } else {
      setNama('');
      setEmail('');
      setPassword('');
      setSelectedEkskulIds([]);
    }
  }, [isOpen, editingUser]);

  if (!isOpen) return null;

  const toggleEkskul = (id: number) => {
    setSelectedEkskulIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      if (isEdit && editingUser) {
        await onUpdate(editingUser, {
          nama,
          email,
          ekskul_ids: selectedEkskulIds,
        });
      } else {
        await onCreate({
          nama,
          email,
          password,
          ekskul_ids: selectedEkskulIds,
        });
      }
      onClose();
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        if (err.errors.length > 0) {
          const mapped: Record<string, string> = {};
          err.errors.forEach((item) => {
            mapped[item.field] = item.message;
          });
          setFieldErrors(mapped);
        }
      } else {
        setErrorMessage('Terjadi kesalahan saat menyimpan data pengelola.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-admin-ink/12 bg-admin-surface p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-admin-ink/12 pb-3.5 sm:items-center sm:pb-4">
          <div>
            <h2 className="text-base font-semibold text-admin-ink">
              {isEdit ? 'Edit Akun Pengelola' : 'Tambah Akun Pengelola'}
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              {isEdit
                ? 'Perbarui profil serta ekstrakurikuler yang ditugaskan.'
                : 'Buat akun pembina dan tentukan ekstrakurikuler yang dikelola.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="shrink-0 rounded-lg p-1.5 text-admin-ink/60 hover:bg-admin-bg hover:text-admin-ink"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-status-danger-border bg-status-danger-bg px-3.5 py-2.5 text-xs text-status-danger-text sm:px-4 sm:py-3">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 sm:mt-5">
          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Budi Santoso, S.Pd."
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            {fieldErrors.nama && (
              <p className="mt-1 text-xs text-status-danger-text">{fieldErrors.nama}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Email Login
            </label>
            <input
              type="email"
              required
              placeholder="pembina@simestra.sch.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-status-danger-text">{fieldErrors.email}</p>
            )}
          </div>

          {!isEdit && (
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Password Awal
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 pr-10 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute inset-y-0 right-3 flex items-center text-admin-ink/60 hover:text-admin-ink"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-4 w-4" />
                  ) : (
                    <EyeIcon className="h-4 w-4" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.password}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Penugasan Ekstrakurikuler (Opsional)
            </label>
            <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-admin-ink/12 bg-admin-bg p-2.5 sm:max-h-44 sm:space-y-1.5 sm:p-3">
              {ekskulOptions.length === 0 ? (
                <p className="text-xs text-admin-ink/60">
                  Belum ada data ekstrakurikuler tersedia.
                </p>
              ) : (
                ekskulOptions.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-admin-ink hover:bg-admin-surface"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEkskulIds.includes(item.id)}
                      onChange={() => toggleEkskul(item.id)}
                      className="h-4 w-4 shrink-0 rounded border-admin-ink/20 accent-admin-ink"
                    />
                    <span className="truncate">{item.nama}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-admin-ink/12 pt-4 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="w-full sm:w-auto"
            >
              Batal
            </Button>
            <Button
              type="submit"
              isLoading={submitting}
              loadingText="Menyimpan..."
              className="w-full sm:w-auto"
            >
              {isEdit ? 'Simpan Perubahan' : 'Buat Akun'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}