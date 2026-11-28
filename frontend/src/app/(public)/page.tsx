'use client';

import React, { useMemo } from 'react';
import { usePublicLanding } from '@/hooks/usePublicLanding';
import PublicHero from '@/components/public/PublicHero';
import EkskulCatalogSection from '@/components/public/EkskulCatalogSection';
import AboutSection from '@/components/public/AboutSection';
import PrestasiTerbaruSection from '@/components/public/PrestasiTerbaruSection';
import KegiatanGallerySection from '@/components/public/KegiatanGallerySection';
import CTASection from '@/components/public/CTASection';

export default function PublicLandingPage() {
  const {
    ekskulList,
    filteredEkskul,
    prestasiList,
    kegiatanList,
    categories,
    search,
    setSearch,
    selectedKategori,
    setSelectedKategori,
    loading,
  } = usePublicLanding();

  const totalAnggota = useMemo(
    () =>
      ekskulList.reduce((acc, item) => acc + item.jumlah_anggota_aktif, 0),
    [ekskulList]
  );

  return (
    <div>
      <PublicHero
        totalEkskul={ekskulList.length}
        totalAnggota={totalAnggota}
        totalPrestasi={prestasiList.length}
      />

      <EkskulCatalogSection
        items={filteredEkskul}
        categories={categories}
        search={search}
        onSearchChange={setSearch}
        selectedKategori={selectedKategori}
        onKategoriChange={setSelectedKategori}
        loading={loading}
        previewLimit={6}
      />

      <AboutSection
        totalEkskul={ekskulList.length}
        totalKategori={categories.length}
      />

      <PrestasiTerbaruSection items={prestasiList} loading={loading} />

      <KegiatanGallerySection items={kegiatanList} loading={loading} />

      <CTASection />
    </div>
  );
}