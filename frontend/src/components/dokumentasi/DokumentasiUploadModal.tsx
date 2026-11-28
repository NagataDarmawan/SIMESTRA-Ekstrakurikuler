'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import { UpdateDokumentasiPayload } from '@/services/dokumentasi.service';
import { KegiatanDokumentasiItem } from '@/types/kegiatan.types';

interface DokumentasiUploadModalProps {
  isOpen: boolean;
  editingItem: KegiatanDokumentasiItem | null;
  onClose: () => void;
  onUpload: (formData: FormData) => Promise<void>;
  onUpdate: (id: number, payload: UpdateDokumentasiPayload) => Promise<void>;
}

export default function DokumentasiUploadModal({
  isOpen,
  editingItem,
  onClose,
  onUpload,
  onUpdate,
}: DokumentasiUploadModalProps) {
  const isEdit = Boolean(editingItem);

  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setFieldErrors({});
    setFile(null);

    if (editingItem) {
      setJudul(editingItem.judul);
      setDeskripsi(editingItem.deskripsi || '');
    } else {
      setJudul('');
      setDeskripsi('');
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      if (isEdit && editingItem) {
        await onUpdate(editingItem.id, { judul, deskripsi });
      } else {
        if (!file) {
          setErrorMessage('Pilih file foto dokumentasi terlebih dahulu.');
          setSubmitting(false);
          return;
        }
        const formData = new FormData();
        formData.append('file', file);
        formData.append('judul', judul);
        if (deskripsi.trim()) {
          formData.append('deskripsi', deskripsi.trim());
        }
        await onUpload(formData);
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
        setErrorMessage('Terjadi kesalahan saat menyimpan dokumentasi.');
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
              {isEdit ? 'Edit Keterangan Dokumentasi' : 'Unggah Dokumentasi'}
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              {isEdit
                ? 'Perbarui judul atau keterangan foto dokumentasi.'
                : 'Unggah foto kegiatan beserta judul dan keterangan singkatnya.'}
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
          {!isEdit && (
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                File Foto (JPG / PNG / WEBP)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="mt-1.5 block w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3 py-2 text-xs text-admin-ink file:mr-3 file:rounded-lg file:border-0 file:bg-admin-ink file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-admin-surface hover:file:opacity-90"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Judul Dokumentasi
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Sesi Pembukaan & Pengarahan Pembina"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            {fieldErrors.judul && (
              <p className="mt-1 text-xs text-status-danger-text">
                {fieldErrors.judul}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Deskripsi (Opsional)
            </label>
            <textarea
              rows={3}
              placeholder="Keterangan momen atau aktivitas pada foto..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            {fieldErrors.deskripsi && (
              <p className="mt-1 text-xs text-status-danger-text">
                {fieldErrors.deskripsi}
              </p>
            )}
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
              loadingText="Mengunggah..."
              className="w-full sm:w-auto"
            >
              {isEdit ? 'Simpan Perubahan' : 'Unggah Dokumentasi'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}