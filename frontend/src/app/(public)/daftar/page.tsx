'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { CheckCircleIcon } from '@heroicons/react/24/outline';
import { publicService } from '@/services/public.service';
import { ApiClientError } from '@/services/apiClient';
import { PublicEkskulItem } from '@/types/public.types';
import SplitTextReveal from '@/components/animation/SplitTextReveal';
import RevealOnScroll from '@/components/animation/RevealOnScroll';

const DEFAULT_DAFTAR_HERO_BG =
  '/images/paskibra2.jpg';

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-status-danger-text">{message}</p>;
}

function PendaftaranFormContent() {
  const searchParams = useSearchParams();
  const preselectedEkskul =
    searchParams.get('ekskul_id') || searchParams.get('ekskul') || '';

  const [ekskulList, setEkskulList] = useState<PublicEkskulItem[]>([]);
  const [nis, setNis] = useState('');
  const [nama, setNama] = useState('');
  const [kelas, setKelas] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState<'L' | 'P'>('L');
  const [nomorHp, setNomorHp] = useState('');
  const [ekskulId, setEkskulId] = useState(preselectedEkskul);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    publicService
      .getEkskulList()
      .then((res) => setEkskulList(res.data || []))
      .catch(() => setEkskulList([]));
  }, []);

  useEffect(() => {
    if (preselectedEkskul) setEkskulId(preselectedEkskul);
  }, [preselectedEkskul]);

  const resetForm = () => {
    setIsSuccess(false);
    setNis('');
    setNama('');
    setKelas('');
    setNomorHp('');
    setFieldErrors({});
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      await publicService.daftarOnline({
        nis: nis.trim(),
        nama: nama.trim(),
        kelas: kelas.trim(),
        jenis_kelamin: jenisKelamin,
        nomor_hp: nomorHp.trim(),
        ekstrakurikuler_id: Number(ekskulId),
      });
      setIsSuccess(true);
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        const mapped: Record<string, string> = {};
        err.errors.forEach((item) => {
          mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      } else {
        setErrorMessage('Terjadi kesalahan saat mengirim pendaftaran.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="rounded-2xl border border-public-ink/10 bg-public-surface p-8 text-center shadow-md">
        <CheckCircleIcon className="mx-auto h-12 w-12 text-status-success-text" />
        <h2 className="mt-3 text-xl font-bold text-public-ink">
          Pendaftaran Berhasil Dikirim
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-public-ink/70 sm:text-sm">
          Data pendaftaran atas nama <strong>{nama}</strong> ({nis}) telah
          tercatat dan menunggu verifikasi pembina/pengelola ekstrakurikuler.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="cursor-pointer rounded-xl border border-public-ink/20 px-4 py-2.5 text-xs font-semibold text-public-ink transition hover:border-public-ink"
          >
            Daftarkan Siswa Lain
          </button>
          <Link
            href="/"
            className="rounded-xl bg-public-accent px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-public-ink/10 bg-public-surface p-6 shadow-md sm:p-8">
      <div>
        <p className="text-xs font-semibold tracking-wider text-public-accent uppercase">
          Formulir Siswa
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-public-ink sm:text-2xl">
          Data Diri & Pilihan Ekskul
        </h2>
        <p className="mt-1 text-xs text-public-ink/65 sm:text-sm">
          Lengkapi identitas siswa dan pilih unit ekstrakurikuler yang ingin
          diikuti.
        </p>
      </div>

      {errorMessage && (
        <div className="mt-5 rounded-xl border border-status-danger-border bg-status-danger-bg px-4 py-3 text-xs text-status-danger-text">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold tracking-wide text-public-ink uppercase">
              NIS (Nomor Induk Siswa)
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: 24090032"
              value={nis}
              onChange={(e) => setNis(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-public-ink/15 bg-public-bg px-3.5 py-2.5 text-sm text-public-ink focus:border-public-accent focus:outline-none"
            />
            <FieldError message={fieldErrors.nis} />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wide text-public-ink uppercase">
              Nama Lengkap Siswa
            </label>
            <input
              type="text"
              required
              placeholder="Nama lengkap sesuai absensi"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-public-ink/15 bg-public-bg px-3.5 py-2.5 text-sm text-public-ink focus:border-public-accent focus:outline-none"
            />
            <FieldError message={fieldErrors.nama} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold tracking-wide text-public-ink uppercase">
              Kelas
            </label>
            <input
              type="text"
              required
              placeholder="Contoh: XI IPA 1"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-public-ink/15 bg-public-bg px-3.5 py-2.5 text-sm text-public-ink focus:border-public-accent focus:outline-none"
            />
            <FieldError message={fieldErrors.kelas} />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wide text-public-ink uppercase">
              Jenis Kelamin
            </label>
            <select
              value={jenisKelamin}
              onChange={(e) => setJenisKelamin(e.target.value as 'L' | 'P')}
              className="mt-1.5 w-full rounded-xl border border-public-ink/15 bg-public-bg px-3.5 py-2.5 text-sm text-public-ink focus:border-public-accent focus:outline-none"
            >
              <option value="L">Laki-laki (L)</option>
              <option value="P">Perempuan (P)</option>
            </select>
            <FieldError message={fieldErrors.jenis_kelamin} />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wide text-public-ink uppercase">
              Nomor HP / WhatsApp
            </label>
            <input
              type="tel"
              required
              placeholder="08xxxxxxxxxx"
              value={nomorHp}
              onChange={(e) => setNomorHp(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-public-ink/15 bg-public-bg px-3.5 py-2.5 text-sm text-public-ink focus:border-public-accent focus:outline-none"
            />
            <FieldError message={fieldErrors.nomor_hp} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wide text-public-ink uppercase">
            Ekstrakurikuler Pilihan
          </label>
          <select
            required
            value={ekskulId}
            onChange={(e) => setEkskulId(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-public-ink/15 bg-public-bg px-3.5 py-2.5 text-sm text-public-ink focus:border-public-accent focus:outline-none"
          >
            <option value="">-- Pilih Unit Ekstrakurikuler --</option>
            {ekskulList.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama} ({item.kategori})
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.ekstrakurikuler_id} />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-xl bg-public-accent py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function PublicDaftarPage() {
  return (
    <div className="min-h-screen bg-public-bg pb-14">
      <section className="relative flex min-h-[340px] items-center overflow-hidden bg-public-navy pt-28 pb-20 text-white sm:h-[380px] sm:pt-32 sm:pb-24">
        <motion.div
          aria-hidden="true"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundImage: `url('${DEFAULT_DAFTAR_HERO_BG}')` }}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-public-navy/95 via-public-navy/85 to-public-navy/65"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <RevealOnScroll delay={0} duration={0.8}>
              <p className="text-xs font-semibold tracking-widest text-public-accent uppercase">
                Registrasi Online Siswa
              </p>
            </RevealOnScroll>

            <SplitTextReveal
              as="h1"
              text="PENDAFTARAN"
              delay={0.1}
              stagger={0.08}
              duration={0.85}
              className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl"
            />

            <RevealOnScroll delay={0.35} duration={0.9}>
              <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                Daftarkan dirimu pada unit ekstrakurikuler sesuai minat dan
                bakat untuk memulai pembinaan rutin bersama pembina sekolah.
              </p>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <div className="relative z-20 mx-auto -mt-10 max-w-2xl px-4 sm:px-6">
        <RevealOnScroll delay={0.45} duration={0.85}>
          <Suspense
            fallback={
              <div className="rounded-2xl border border-public-ink/10 bg-public-surface p-8 text-center text-sm text-public-ink/55 shadow-md">
                Memuat formulir pendaftaran...
              </div>
            }
          >
            <PendaftaranFormContent />
          </Suspense>
        </RevealOnScroll>
      </div>
    </div>
  );
}