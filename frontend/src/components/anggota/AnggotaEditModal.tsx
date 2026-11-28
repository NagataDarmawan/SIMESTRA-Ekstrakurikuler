'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  AnggotaItem,
  UpdateDataAnggotaPayload,
} from '@/types/anggota.types';
import { JenisKelamin } from '@/types/pendaftaran.types';

interface AnggotaEditModalProps {
  item: AnggotaItem | null;
  onClose: () => void;
  onUpdateData: (
    id: number,
    payload: UpdateDataAnggotaPayload
  ) => Promise<void>;
}

export default function AnggotaEditModal({
  item,
  onClose,
  onUpdateData,
}: AnggotaEditModalProps) {
  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [kelas, setKelas] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<JenisKelamin>('L');
  const [nomorHp, setNomorHp] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!item) return;
    setErrorMessage('');
    setFieldErrors({});
    setNama(item.siswa.nama);
    setNis(item.siswa.nis);
    setKelas(item.siswa.kelas);
    setJenisKelamin(item.siswa.jenisKelamin);
    setNomorHp(item.siswa.nomorHp);
  }, [item]);

  if (!item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      await onUpdateData(item.id, {
        nama,
        nis,
        kelas,
        jenis_kelamin: jenisKelamin,
        nomor_hp: nomorHp,
      });
      onClose();
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        if (err.errors.length > 0) {
          const mapped: Record<string, string> = {};
          err.errors.forEach((errItem) => {
            mapped[errItem.field] = errItem.message;
          });
          setFieldErrors(mapped);
        }
      } else {
        setErrorMessage('Terjadi kesalahan saat memperbarui biodata anggota.');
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
              Edit Biodata Anggota
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              Unit: {item.ekstrakurikuler.nama}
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                NIS Siswa
              </label>
              <input
                type="text"
                required
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              />
              {fieldErrors.nis && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.nis}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Kelas
              </label>
              <input
                type="text"
                required
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              />
              {fieldErrors.kelas && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.kelas}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Nama Lengkap Siswa
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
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
                Jenis Kelamin
              </label>
              <select
                value={jenisKelamin}
                onChange={(e) =>
                  setJenisKelamin(e.target.value as JenisKelamin)
                }
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
              {fieldErrors.jenis_kelamin && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.jenis_kelamin}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Nomor HP / WhatsApp
              </label>
              <input
                type="tel"
                required
                value={nomorHp}
                onChange={(e) => setNomorHp(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
              />
              {fieldErrors.nomor_hp && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.nomor_hp}
                </p>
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
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}