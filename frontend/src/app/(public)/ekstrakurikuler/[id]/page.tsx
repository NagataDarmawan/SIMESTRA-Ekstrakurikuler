'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { usePublicEkskulDetail } from '@/hooks/usePublicEkskulDetail';
import EkskulDetailHero, {
  EkskulDetailTab,
} from '@/components/public/EkskulDetailHero';
import SusunanOrganisasiSection from '@/components/public/SusunanOrganisasiSection';
import EkskulAnggotaSection, {
  AnggotaItem,
} from '@/components/public/EkskulAnggotaSection';
import EkskulPrestasiSection from '@/components/public/EkskulPrestasiSection';
import EkskulKegiatanSection from '@/components/public/EkskulKegiatanSection';

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

const DEFAULT_DETAIL_HERO_BG = '/images/paskibra2.jpg';

const toMediaUrl = (path?: string | null) =>
  !path
    ? ''
    : /^https?:\/\//i.test(path)
      ? path
      : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export default function PublicEkskulDetailPage() {
  const params = useParams();
  const id = Number(params?.id);
  const { detail, loading } = usePublicEkskulDetail(id);
  const [activeTab, setActiveTab] = useState<EkskulDetailTab>(
    'struktur-organisasi'
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-public-bg">
        <div className="h-[340px] animate-pulse bg-public-navy/90 sm:h-[380px]" />
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="h-52 animate-pulse rounded-2xl bg-public-surface" />
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-public-bg px-4 pt-24 text-center">
        <h1 className="text-2xl font-bold text-public-ink sm:text-3xl">
          Ekstrakurikuler Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-public-ink/65">
          Data ekstrakurikuler tidak tersedia atau sedang tidak aktif.
        </p>
        <Link
          href="/ekstrakurikuler"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-public-navy px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Kembali ke Daftar Ekstrakurikuler</span>
        </Link>
      </div>
    );
  }

  const firstDocPath = detail.kegiatan_terbaru?.[0]?.dokumentasi?.[0]?.file_path;
  const heroBgUrl =
    toMediaUrl(detail.foto_url) ||
    toMediaUrl(firstDocPath) ||
    DEFAULT_DETAIL_HERO_BG;

  const anggotaList = (detail as { anggota?: AnggotaItem[] }).anggota || [];

  return (
    <div className="min-h-screen bg-public-bg">
      <EkskulDetailHero
        id={detail.id}
        nama={detail.nama}
        kategori={detail.kategori}
        deskripsi={detail.deskripsi}
        jadwal={detail.jadwal}
        lokasi={detail.lokasi}
        jumlahAnggotaAktif={detail.jumlah_anggota_aktif}
        heroBgUrl={heroBgUrl}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeTab === 'struktur-organisasi' && (
          <SusunanOrganisasiSection
            guruPembina={detail.guru_pembina}
            pengurus={detail.susunan_organisasi}
          />
        )}

        {activeTab === 'anggota' && (
          <EkskulAnggotaSection anggota={anggotaList} />
        )}

        {activeTab === 'prestasi' && (
          <EkskulPrestasiSection prestasi={detail.prestasi} />
        )}

        {activeTab === 'kegiatan' && (
          <EkskulKegiatanSection
            kegiatan={detail.kegiatan_terbaru}
            apiBaseUrl={API_BASE_URL}
          />
        )}
      </div>
    </div>
  );
}