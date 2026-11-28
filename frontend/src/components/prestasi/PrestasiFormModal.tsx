'use client';

import React, { useEffect, useState } from 'react';
import ModalDialog from '@/components/ui/ModalDialog';
import Button from '@/components/ui/Button';
import { ApiClientError } from '@/services/apiClient';
import {
  PrestasiItem,
  PrestasiPayload,
  TingkatPrestasi,
} from '@/types/prestasi.types';
import { EkskulItem } from '@/types/ekskul.types';

const TINGKAT_CHOICES: { label: string; value: TingkatPrestasi }[] = [
  { label: 'Sekolah', value: 'SEKOLAH' },
  { label: 'Kecamatan', value: 'KECAMATAN' },
  { label: 'Kabupaten / Kota', value: 'KABUPATEN_KOTA' },
  { label: 'Provinsi', value: 'PROVINSI' },
  { label: 'Nasional', value: 'NASIONAL' },
  { label: 'Internasional', value: 'INTERNASIONAL' },
];

interface PrestasiFormModalProps {
  isOpen: boolean;
  editingItem: PrestasiItem | null;
  ekskulList: EkskulItem[];
  defaultEkskulId?: string;
  onClose: () => void;
  onCreate: (payload: PrestasiPayload) => Promise<void>;
  onUpdate: (
    id: number,
    payload: Omit<PrestasiPayload, 'ekstrakurikuler_id'>
  ) => Promise<void>;
}

export default function PrestasiFormModal({
  isOpen,
  editingItem,
  ekskulList,
  defaultEkskulId,
  onClose,
  onCreate,
  onUpdate,
}: PrestasiFormModalProps) {
  const [ekskulId, setEkskulId] = useState('');
  const [kejuaraan, setKejuaraan] = useState('');
  const [peringkat, setPeringkat] = useState('');
  const [tingkat, setTingkat] = useState<TingkatPrestasi>('KABUPATEN_KOTA');
  const [penyelenggara, setPenyelenggara] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [peraih, setPeraih] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingItem) {
      setEkskulId(String(editingItem.ekstrakurikuler_id));
      setKejuaraan(editingItem.nama_kejuaraan);
      setPeringkat(editingItem.peringkat);
      setTingkat(editingItem.tingkat);
      setPenyelenggara(editingItem.penyelenggara || '');
      setTanggal(editingItem.tanggal.slice(0, 10));
      setPeraih(editingItem.nama_peraih);
      setKeterangan(editingItem.keterangan || '');
    } else {
      setEkskulId(
        defaultEkskulId || (ekskulList[0] ? String(ekskulList[0].id) : '')
      );
      setKejuaraan('');
      setPeringkat('');
      setTingkat('KABUPATEN_KOTA');
      setPenyelenggara('');
      setTanggal(new Date().toISOString().slice(0, 10));
      setPeraih('');
      setKeterangan('');
    }
  }, [isOpen, editingItem, defaultEkskulId, ekskulList]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      setSubmitting(true);
      if (editingItem) {
        await onUpdate(editingItem.id, {
          nama_kejuaraan: kejuaraan.trim(),
          peringkat: peringkat.trim(),
          tingkat,
          penyelenggara: penyelenggara.trim() || undefined,
          tanggal,
          nama_peraih: peraih.trim(),
          keterangan: keterangan.trim() || undefined,
        });
      } else {
        await onCreate({
          ekstrakurikuler_id: Number(ekskulId),
          nama_kejuaraan: kejuaraan.trim(),
          peringkat: peringkat.trim(),
          tingkat,
          penyelenggara: penyelenggara.trim() || undefined,
          tanggal,
          nama_peraih: peraih.trim(),
          keterangan: keterangan.trim() || undefined,
        });
      }
      onClose();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : 'Gagal menyimpan data prestasi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? 'Edit Data Prestasi' : 'Catat Prestasi Baru'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="rounded-xl border border-status-danger-border bg-status-danger-bg px-3.5 py-2.5 text-xs text-status-danger-text">
            {errorMsg}
          </div>
        )}

        {!editingItem && (
          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Ekstrakurikuler
            </label>
            <select
              required
              value={ekskulId}
              onChange={(e) => setEkskulId(e.target.value)}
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
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Peringkat / Juara
            </label>
            <input
              type="text"
              required
              value={peringkat}
              onChange={(e) => setPeringkat(e.target.value)}
              placeholder="Contoh: Juara 1 / Medali Emas"
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Tingkat Kejuaraan
            </label>
            <select
              value={tingkat}
              onChange={(e) => setTingkat(e.target.value as TingkatPrestasi)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
            >
              {TINGKAT_CHOICES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-admin-ink uppercase">
            Nama Kejuaraan / Lomba
          </label>
          <input
            type="text"
            required
            value={kejuaraan}
            onChange={(e) => setKejuaraan(e.target.value)}
            placeholder="Olimpiade Sains Nasional / Liga Pelajar"
            className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Nama Peraih (Siswa / Tim)
            </label>
            <input
              type="text"
              required
              value={peraih}
              onChange={(e) => setPeraih(e.target.value)}
              placeholder="Tim Basket Putra / Budi Santoso"
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-admin-ink uppercase">
              Tanggal Kejuaraan
            </label>
            <input
              type="date"
              required
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-admin-ink uppercase">
            Penyelenggara (Opsional)
          </label>
          <input
            type="text"
            value={penyelenggara}
            onChange={(e) => setPenyelenggara(e.target.value)}
            placeholder="Dinas Pendidikan / Kemendikbud"
            className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-admin-ink uppercase">
            Keterangan Tambahan (Opsional)
          </label>
          <textarea
            rows={2}
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Catatan tambahan kejuaraan..."
            className="mt-1.5 w-full rounded-xl border border-admin-ink/15 bg-admin-bg px-3.5 py-2.5 text-sm text-admin-ink focus:border-admin-ink focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={submitting} loadingText="Menyimpan...">
            Simpan
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}