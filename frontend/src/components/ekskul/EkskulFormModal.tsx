'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PhotoIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  CreateEkskulPayload,
  EkskulItem,
  StatusEkskul,
  UpdateEkskulPayload,
} from '@/types/ekskul.types';
import { PengelolaItem } from '@/types/pengelola.types';

interface EkskulFormModalProps {
  isOpen: boolean;
  editingEkskul: EkskulItem | null;
  pengelolaOptions: PengelolaItem[];
  onClose: () => void;
  onCreate: (
    payload: CreateEkskulPayload & { user_ids: number[] }
  ) => Promise<void>;
  onUpdate: (
    item: EkskulItem,
    payload: UpdateEkskulPayload & { user_ids: number[] }
  ) => Promise<void>;
}

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

const toMediaUrl = (path?: string | null) =>
  !path
    ? ''
    : /^https?:\/\//i.test(path)
      ? path
      : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink placeholder-admin-ink/40 focus:border-admin-ink focus:bg-admin-surface focus:outline-none';

export default function EkskulFormModal({
  isOpen,
  editingEkskul,
  pengelolaOptions,
  onClose,
  onCreate,
  onUpdate,
}: EkskulFormModalProps) {
  const isEdit = Boolean(editingEkskul);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState('');
  const [guruPembina, setGuruPembina] = useState('');
  const [jadwal, setJadwal] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [status, setStatus] = useState<StatusEkskul>('AKTIF');
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    setFieldErrors({});
    setFotoFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';

    if (editingEkskul) {
      setNama(editingEkskul.nama);
      setKategori(editingEkskul.kategori);
      setGuruPembina(editingEkskul.guru_pembina || '');
      setJadwal(editingEkskul.jadwal || '');
      setLokasi(editingEkskul.lokasi || '');
      setDeskripsi(editingEkskul.deskripsi || '');
      setStatus(editingEkskul.status);
      setSelectedUserIds(editingEkskul.pengelola.map((p) => p.id));
    } else {
      setNama('');
      setKategori('');
      setGuruPembina('');
      setJadwal('');
      setLokasi('');
      setDeskripsi('');
      setStatus('AKTIF');
      setSelectedUserIds([]);
    }
  }, [isOpen, editingEkskul]);

  useEffect(() => {
    if (!fotoFile) {
      setPreviewUrl(toMediaUrl(editingEkskul?.foto_url));
      return;
    }

    const objectUrl = URL.createObjectURL(fotoFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [fotoFile, editingEkskul]);

  if (!isOpen) return null;

  const availablePengelola = pengelolaOptions.filter((akun) => {
    if (selectedUserIds.includes(akun.id)) return false;
    return (
      akun.assigned_ekskul.length === 0 ||
      akun.assigned_ekskul.some((e) => e.id === editingEkskul?.id)
    );
  });

  const selectedPengelolaList = pengelolaOptions.filter((akun) =>
    selectedUserIds.includes(akun.id)
  );

  const handleSelectPengelola = (value: string) => {
    const id = Number(value);
    if (id && !selectedUserIds.includes(id)) {
      setSelectedUserIds((prev) => [...prev, id]);
    }
  };

  const handleRemovePengelola = (id: number) => {
    setSelectedUserIds((prev) => prev.filter((item) => item !== id));
  };

  const handleClearFoto = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    setFotoFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const payload = {
        nama,
        kategori,
        guru_pembina: guruPembina,
        jadwal,
        lokasi,
        deskripsi,
        status,
        user_ids: selectedUserIds,
        foto: fotoFile,
      };

      if (isEdit && editingEkskul) {
        await onUpdate(editingEkskul, payload);
      } else {
        await onCreate(payload);
      }
      onClose();
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        const mapped: Record<string, string> = {};
        err.errors.forEach((item) => {
          mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      } else {
        setErrorMessage(
          'Terjadi kesalahan saat menyimpan data ekstrakurikuler.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-admin-ink/40 p-3 backdrop-blur-xs sm:p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-admin-ink/12 bg-admin-surface p-4 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-admin-ink/12 pb-3.5 sm:items-center sm:pb-4">
          <div>
            <h2 className="text-base font-semibold text-admin-ink">
              {isEdit ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler Baru'}
            </h2>
            <p className="mt-0.5 text-xs text-admin-ink/60">
              {isEdit
                ? 'Perbarui profil unit, foto sampul, jadwal latihan, dan penugasan akun pengelola.'
                : 'Daftarkan unit ekstrakurikuler sekolah beserta foto, pembina, dan jadwalnya.'}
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
              Foto Sampul Ekstrakurikuler (Opsional)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFotoFile(e.target.files?.[0] || null)}
              className="hidden"
            />

            {previewUrl ? (
              <div className="relative mt-1.5 overflow-hidden rounded-xl border border-admin-ink/15 bg-admin-bg">
                <img
                  src={previewUrl}
                  alt="Pratinjau foto ekstrakurikuler"
                  onError={() => setPreviewUrl('')}
                  className="h-44 w-full object-cover"
                />
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-lg bg-admin-ink/80 px-2.5 py-1 text-[11px] font-medium text-admin-bg transition hover:bg-admin-ink"
                  >
                    Ganti Foto
                  </button>
                  {fotoFile && (
                    <button
                      type="button"
                      onClick={handleClearFoto}
                      aria-label="Batalkan pilihan foto"
                      className="cursor-pointer rounded-lg bg-black/70 p-1 text-white transition hover:bg-black"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-admin-ink/25 bg-admin-bg px-4 py-6 text-center transition hover:border-admin-ink/50"
              >
                <PhotoIcon className="h-7 w-7 text-admin-ink/45" />
                <span className="mt-2 text-xs font-medium text-admin-ink">
                  Klik untuk unggah foto ekstrakurikuler
                </span>
                <span className="mt-0.5 text-[11px] text-admin-ink/55">
                  Format JPG, PNG, atau WEBP
                </span>
              </button>
            )}

            {fieldErrors.foto && (
              <p className="mt-1 text-xs text-status-danger-text">
                {fieldErrors.foto}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Nama Ekstrakurikuler
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Pramuka Inti"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className={INPUT_CLASS}
              />
              {fieldErrors.nama && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.nama}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Kategori
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Olahraga, Seni, Akademik"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className={INPUT_CLASS}
              />
              {fieldErrors.kategori && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.kategori}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Guru Pembina
              </label>
              <input
                type="text"
                placeholder="Contoh: Drs. Ahmad Fauzi"
                value={guruPembina}
                onChange={(e) => setGuruPembina(e.target.value)}
                className={INPUT_CLASS}
              />
              {fieldErrors.guru_pembina && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.guru_pembina}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Status Unit
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusEkskul)}
                className={INPUT_CLASS}
              >
                <option value="AKTIF">AKTIF</option>
                <option value="TIDAK_AKTIF">TIDAK AKTIF</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Jadwal Latihan
              </label>
              <input
                type="text"
                placeholder="Contoh: Jumat, 15.00 - 17.00 WIB"
                value={jadwal}
                onChange={(e) => setJadwal(e.target.value)}
                className={INPUT_CLASS}
              />
              {fieldErrors.jadwal && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.jadwal}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
                Lokasi Kegiatan
              </label>
              <input
                type="text"
                placeholder="Contoh: Lapangan Utama / Aula"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                className={INPUT_CLASS}
              />
              {fieldErrors.lokasi && (
                <p className="mt-1 text-xs text-status-danger-text">
                  {fieldErrors.lokasi}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium tracking-wide text-admin-ink uppercase">
              Deskripsi Singkat
            </label>
            <textarea
              rows={3}
              placeholder="Jelaskan fokus kegiatan, materi latihan, atau prestasi unit..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className={INPUT_CLASS}
            />
            {fieldErrors.deskripsi && (
              <p className="mt-1 text-xs text-status-danger-text">
                {fieldErrors.deskripsi}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="pengelola-select"
              className="block text-xs font-medium tracking-wide text-admin-ink uppercase"
            >
              Penugasan Akun Pengelola (Opsional)
            </label>

            <select
              id="pengelola-select"
              value=""
              onChange={(e) => handleSelectPengelola(e.target.value)}
              disabled={
                pengelolaOptions.length === 0 || availablePengelola.length === 0
              }
              className={`${INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <option value="">
                {pengelolaOptions.length === 0
                  ? 'Belum ada akun pengelola terdaftar'
                  : availablePengelola.length === 0
                    ? 'Tidak ada akun pengelola yang tersedia'
                    : '-- Pilih akun pengelola untuk ditugaskan --'}
              </option>
              {availablePengelola.map((akun) => (
                <option key={akun.id} value={akun.id}>
                  {akun.nama} ({akun.email})
                </option>
              ))}
            </select>

            {selectedPengelolaList.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {selectedPengelolaList.map((akun) => (
                  <span
                    key={akun.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-admin-ink/15 bg-admin-bg px-2.5 py-1 text-xs font-medium text-admin-ink"
                  >
                    <span>{akun.nama}</span>
                    <button
                      type="button"
                      onClick={() => handleRemovePengelola(akun.id)}
                      aria-label={`Hapus penugasan ${akun.nama}`}
                      className="rounded p-0.5 text-admin-ink/55 transition hover:bg-admin-ink/10 hover:text-admin-ink"
                    >
                      <XMarkIcon className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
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
              {isEdit ? 'Simpan Perubahan' : 'Simpan Ekstrakurikuler'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}