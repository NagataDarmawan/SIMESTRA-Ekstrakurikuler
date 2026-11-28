'use client';

import React, { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  CreatePendaftaranManualPayload,
  JenisKelamin,
  PendaftaranItem,
  UpdateDataPendaftaranPayload,
} from '@/types/pendaftaran.types';
import { EkskulItem } from '@/types/ekskul.types';

interface PendaftaranFormModalProps {
  isOpen: boolean;
  editingItem: PendaftaranItem | null;
  ekskulOptions: EkskulItem[];
  onClose: () => void;
  onCreateManual: (payload: CreatePendaftaranManualPayload) => Promise<void>;
  onUpdateData: (
    id: number,
    payload: UpdateDataPendaftaranPayload
  ) => Promise<void>;
}

export default function PendaftaranFormModal({
  isOpen,
  editingItem,
  ekskulOptions,
  onClose,
  onCreateManual,
  onUpdateData,
}: PendaftaranFormModalProps) {
  const isEdit = Boolean(editingItem);

  const [nama, setNama] = useState('');
  const [nis, setNis] = useState('');
  const [kelas, setKelas] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<JenisKelamin>('L');
  const [nomorHp, setNomorHp] = useState('');
  const [ekskulId, setEkskulId] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setFieldErrors({});

    if (editingItem) {
      setNama(editingItem.siswa.nama);
      setNis(editingItem.siswa.nis);
      setKelas(editingItem.siswa.kelas);
      setJenisKelamin(editingItem.siswa.jenisKelamin);
      setNomorHp(editingItem.siswa.nomorHp);
      setEkskulId(String(editingItem.ekstrakurikulerId));
    } else {
      setNama('');
      setNis('');
      setKelas('');
      setJenisKelamin('L');
      setNomorHp('');
      setEkskulId(ekskulOptions.length === 1 ? String(ekskulOptions[0].id) : '');
    }
  }, [isOpen, editingItem, ekskulOptions]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      if (isEdit && editingItem) {
        await onUpdateData(editingItem.id, {
          nama,
          nis,
          kelas,
          jenis_kelamin: jenisKelamin,
          nomor_hp: nomorHp,
        });
      } else {
        await onCreateManual({
          nama,
          nis,
          kelas,
          jenis_kelamin: jenisKelamin,
          nomor_hp: nomorHp,
          ekstrakurikuler_id: Number(ekskulId),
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
        setErrorMessage('Terjadi kesalahan saat menyimpan data pendaftaran.');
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
              {isEdit ? 'Edit Biodata Pendaftar' : 'Pendaftaran Manual Siswa'}
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              {isEdit
                ? 'Perbarui data identitas siswa jika terdapat kesalahan pengisian.'
                : 'Daftarkan siswa secara langsung ke unit ekstrakurikuler tujuan.'}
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                NIS Siswa
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: 20241001"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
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
                placeholder="Contoh: X IPA 1"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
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
              placeholder="Masukkan nama lengkap siswa"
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
                placeholder="Contoh: 081234567890"
                value={nomorHp}
                onChange={(e) => setNomorHp(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none"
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
              {isEdit ? 'Simpan Perubahan' : 'Daftarkan Siswa'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}