'use client';

import React, { useEffect, useMemo, useState } from 'react';
import ModalDialog from '@/components/ui/ModalDialog';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  CreatePengurusPayload,
  PengurusItem,
  UpdatePengurusPayload,
} from '@/types/pengurus.types';
import { EkskulItem } from '@/types/ekskul.types';
import { AnggotaItem } from '@/types/anggota.types';

interface PengurusFormModalProps {
  isOpen: boolean;
  editingItem: PengurusItem | null;
  existingPengurus: PengurusItem[];
  ekskulList: EkskulItem[];
  anggotaList: AnggotaItem[];
  defaultEkskulId?: string;
  onClose: () => void;
  onCreate: (payload: CreatePengurusPayload) => Promise<void>;
  onUpdate: (id: number, payload: UpdatePengurusPayload) => Promise<void>;
}

export default function PengurusFormModal({
  isOpen,
  editingItem,
  existingPengurus,
  ekskulList,
  anggotaList,
  defaultEkskulId,
  onClose,
  onCreate,
  onUpdate,
}: PengurusFormModalProps) {
  const [ekskulId, setEkskulId] = useState('');
  const [anggotaId, setAnggotaId] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [urutan, setUrutan] = useState('1');
  const [periode, setPeriode] = useState('2026/2027');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Daftar urutan yang sudah terpakai di ekstrakurikuler terpilih (kecuali item yang sedang diedit)
  const usedUrutanList = useMemo(() => {
    const targetEkskulId = editingItem
      ? editingItem.ekstrakurikuler_id
      : Number(ekskulId);
    if (!targetEkskulId) return [];

    return existingPengurus
      .filter(
        (p) =>
          p.ekstrakurikuler_id === targetEkskulId &&
          (!editingItem || p.id !== editingItem.id)
      )
      .map((p) => p.urutan)
      .sort((a, b) => a - b);
  }, [existingPengurus, ekskulId, editingItem]);

  // Hitung urutan kosong terkecil berikutnya (misal 1, 2 terpakai -> otomatis 3; jika 2 dihapus -> otomatis 2)
  const getNextAvailableUrutan = (targetEkskulId: number) => {
    const usedSet = new Set(
      existingPengurus
        .filter((p) => p.ekstrakurikuler_id === targetEkskulId)
        .map((p) => p.urutan)
    );
    let candidate = 1;
    while (usedSet.has(candidate)) {
      candidate += 1;
    }
    return candidate;
  };

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingItem) {
      setEkskulId(String(editingItem.ekstrakurikuler_id));
      setAnggotaId(String(editingItem.keanggotaan_id));
      setJabatan(editingItem.jabatan);
      setUrutan(String(editingItem.urutan));
      setPeriode(editingItem.periode || '');
    } else {
      const initialEkskul =
        defaultEkskulId || (ekskulList[0] ? String(ekskulList[0].id) : '');
      setEkskulId(initialEkskul);
      setAnggotaId('');
      setJabatan('');
      setUrutan(
        initialEkskul ? String(getNextAvailableUrutan(Number(initialEkskul))) : '1'
      );
      setPeriode('2026/2027');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingItem, defaultEkskulId, ekskulList]);

  const filteredAnggota = useMemo(() => {
    if (!ekskulId) return [];
    const registeredAnggotaIds = new Set(
      existingPengurus
        .filter((p) => p.ekstrakurikuler_id === Number(ekskulId))
        .map((p) => p.keanggotaan_id)
    );
    return anggotaList.filter(
      (a) =>
        a.ekstrakurikuler.id === Number(ekskulId) &&
        !registeredAnggotaIds.has(a.id)
    );
  }, [anggotaList, existingPengurus, ekskulId]);

  const isUrutanDuplicate = useMemo(() => {
    const num = Number(urutan);
    if (!num || Number.isNaN(num)) return false;
    return usedUrutanList.includes(num);
  }, [urutan, usedUrutanList]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isUrutanDuplicate) {
      setErrorMsg(
        `Urutan tampil ${urutan} sudah digunakan pada ekstrakurikuler ini. Pilih nomor urutan lain.`
      );
      return;
    }

    try {
      setSubmitting(true);
      if (editingItem) {
        await onUpdate(editingItem.id, {
          jabatan: jabatan.trim(),
          urutan: Number(urutan) || 1,
          periode: periode.trim() || undefined,
        });
      } else {
        await onCreate({
          ekstrakurikuler_id: Number(ekskulId),
          keanggotaan_id: Number(anggotaId),
          jabatan: jabatan.trim(),
          urutan: Number(urutan) || 1,
          periode: periode.trim() || undefined,
        });
      }
      onClose();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menyimpan data pengurus.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingItem
          ? 'Edit Jabatan Pengurus'
          : 'Tambah Pengurus Ekstrakurikuler'
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-3.5 py-2.5 text-xs text-status-danger-text">
            {errorMsg}
          </div>
        )}

        {!editingItem && (
          <>
            <div>
              <label className="block text-xs font-medium text-admin-ink uppercase">
                Ekstrakurikuler
              </label>
              <select
                required
                value={ekskulId}
                onChange={(e) => {
                  const val = e.target.value;
                  setEkskulId(val);
                  setAnggotaId('');
                  if (val) {
                    setUrutan(String(getNextAvailableUrutan(Number(val))));
                  }
                }}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
              >
                <option value="">-- Pilih Ekstrakurikuler --</option>
                {ekskulList.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-admin-ink uppercase">
                Siswa Anggota Aktif
              </label>
              <select
                required
                value={anggotaId}
                onChange={(e) => setAnggotaId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
              >
                <option value="">-- Pilih Anggota Aktif --</option>
                {filteredAnggota.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.siswa.nama} ({a.siswa.nis} - {a.siswa.kelas})
                  </option>
                ))}
              </select>
              {ekskulId && filteredAnggota.length === 0 && (
                <p className="mt-1 text-xs text-admin-ink/55">
                  Semua anggota aktif di ekstrakurikuler ini sudah menjadi pengurus atau belum ada anggota.
                </p>
              )}
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-medium text-admin-ink uppercase">
            Jabatan Kepengurusan
          </label>
          <input
            type="text"
            required
            value={jabatan}
            onChange={(e) => setJabatan(e.target.value)}
            placeholder="Contoh: Ketua, Wakil Ketua, Sekretaris, Bendahara"
            className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Urutan Tampil
            </label>
            <input
              type="number"
              min={1}
              required
              value={urutan}
              onChange={(e) => setUrutan(e.target.value)}
              className={`mt-1.5 w-full rounded-xl border bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:outline-none ${
                isUrutanDuplicate
                  ? 'border-status-danger-text focus:border-status-danger-text'
                  : 'border-admin-ink/15 focus:border-admin-ink'
              }`}
            />
            {isUrutanDuplicate ? (
              <p className="mt-1 text-[11px] font-medium text-status-danger-text">
                Urutan {urutan} sudah dipakai!
              </p>
            ) : (
              usedUrutanList.length > 0 && (
                <p className="mt-1 text-[11px] text-admin-ink/55">
                  Sudah terpakai: {usedUrutanList.join(', ')}
                </p>
              )
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Periode
            </label>
            <input
              type="text"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              placeholder="2026/2027"
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            type="submit"
            disabled={isUrutanDuplicate}
            isLoading={submitting}
            loadingText="Menyimpan..."
          >
            Simpan
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}