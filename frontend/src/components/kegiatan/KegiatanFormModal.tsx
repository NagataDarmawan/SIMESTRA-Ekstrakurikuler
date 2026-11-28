'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  CreateKegiatanPayload,
  KegiatanItem,
  StatusKegiatan,
  UpdateKegiatanPayload,
} from '@/types/kegiatan.types';
import { EkskulItem } from '@/types/ekskul.types';

interface KegiatanFormModalProps {
  isOpen: boolean;
  editingItem: KegiatanItem | null;
  ekskulOptions: EkskulItem[];
  onClose: () => void;
  onCreate: (payload: CreateKegiatanPayload) => Promise<void>;
  onUpdate: (id: number, payload: UpdateKegiatanPayload) => Promise<void>;
}

const toLocalDatetimeInput = (isoString: string) => {
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function KegiatanFormModal({
  isOpen,
  editingItem,
  ekskulOptions,
  onClose,
  onCreate,
  onUpdate,
}: KegiatanFormModalProps) {
  const isEdit = Boolean(editingItem);

  const [ekskulId, setEkskulId] = useState<string>('');
  const [nama, setNama] = useState<string>('');
  const [tanggal, setTanggal] = useState<string>('');
  const [lokasi, setLokasi] = useState<string>('');
  const [deskripsi, setDeskripsi] = useState<string>('');
  const [status, setStatus] = useState<StatusKegiatan>('RENCANA');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setFieldErrors({});

    if (editingItem) {
      setEkskulId(String(editingItem.ekstrakurikulerId));
      setNama(editingItem.nama);
      setTanggal(toLocalDatetimeInput(editingItem.tanggal));
      setLokasi(editingItem.lokasi || '');
      setDeskripsi(editingItem.deskripsi || '');
      setStatus(editingItem.status);
    } else {
      setEkskulId(ekskulOptions.length === 1 ? String(ekskulOptions[0].id) : '');
      setNama('');
      setTanggal('');
      setLokasi('');
      setDeskripsi('');
      setStatus('RENCANA');
    }
  }, [isOpen, editingItem, ekskulOptions]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const isoTanggal = new Date(tanggal).toISOString();

      if (isEdit && editingItem) {
        await onUpdate(editingItem.id, {
          nama,
          tanggal: isoTanggal,
          lokasi,
          deskripsi,
          status,
        });
      } else {
        await onCreate({
          ekstrakurikuler_id: Number(ekskulId),
          nama,
          tanggal: isoTanggal,
          lokasi,
          deskripsi,
          status,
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
        setErrorMessage('Terjadi kesalahan saat menyimpan agenda kegiatan.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-admin-ink/12 bg-admin-surface p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-admin-ink/12 pb-3.5 sm:items-center sm:pb-4">
          <div>
            <h2 className="text-base font-semibold text-admin-ink">
              {isEdit ? 'Edit Agenda Kegiatan' : 'Tambah Agenda Kegiatan'}
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              {isEdit
                ? 'Perbarui jadwal, lokasi, atau status pelaksanaan kegiatan.'
                : 'Catat jadwal latihan rutin, perlombaan, atau acara ekstrakurikuler.'}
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
                Unit Ekstrakurikuler
              </label>
              <select
                required
                value={ekskulId}
                onChange={(e) => setEkskulId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              >
                <option value="">-- Pilih Ekstrakurikuler --</option>
                {ekskulOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nama} ({item.kategori})
                  </option>
                ))}
              </select>
              {fieldErrors.ekstrakurikuler_id && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.ekstrakurikuler_id}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Nama Kegiatan
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: Latihan Gabungan Persiapan Lomba"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            {fieldErrors.nama && (
              <p className="mt-1 text-xs text-status-danger-text">
                {fieldErrors.nama}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Tanggal & Waktu
              </label>
              <input
                type="datetime-local"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              />
              {fieldErrors.tanggal && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.tanggal}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Status Kegiatan
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusKegiatan)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              >
                <option value="RENCANA">RENCANA</option>
                <option value="BERLANGSUNG">BERLANGSUNG</option>
                <option value="SELESAI">SELESAI</option>
                <option value="DIBATALKAN">DIBATALKAN</option>
              </select>
              {fieldErrors.status && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.status}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Lokasi Kegiatan
            </label>
            <input
              type="text"
              placeholder="Contoh: Lapangan Upacara / Aula Sekolah"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
            />
            {fieldErrors.lokasi && (
              <p className="mt-1 text-xs text-status-danger-text">
                {fieldErrors.lokasi}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Deskripsi / Catatan
            </label>
            <textarea
              rows={3}
              placeholder="Rincian susunan acara, perlengkapan, atau catatan kegiatan..."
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
              loadingText="Menyimpan..."
              className="w-full sm:w-auto"
            >
              {isEdit ? 'Simpan Perubahan' : 'Simpan Kegiatan'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}