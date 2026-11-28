'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { publicService } from '@/services/public.service';
import {
  PublicEkskulItem,
  PublicKegiatanItem,
  PublicPrestasiItem,
} from '@/types/public.types';

export function usePublicLanding() {
  const [ekskulList, setEkskulList] = useState<PublicEkskulItem[]>([]);
  const [prestasiList, setPrestasiList] = useState<PublicPrestasiItem[]>([]);
  const [kegiatanList, setKegiatanList] = useState<PublicKegiatanItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [ekskulRes, prestasiRes, kegiatanRes] = await Promise.all([
        publicService.getEkskulList(),
        publicService.getPrestasiTerbaru(6),
        publicService.getKegiatanList(6),
      ]);

      if (ekskulRes.data) setEkskulList(ekskulRes.data);
      if (prestasiRes.data) setPrestasiList(prestasiRes.data);
      if (kegiatanRes.data) setKegiatanList(kegiatanRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const categories = useMemo(() => {
    const set = new Set(ekskulList.map((e) => e.kategori).filter(Boolean));
    return Array.from(set).sort();
  }, [ekskulList]);

  const filteredEkskul = useMemo(() => {
    return ekskulList.filter((item) => {
      const matchKategori =
        !selectedKategori || item.kategori === selectedKategori;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q) ||
        (item.deskripsi && item.deskripsi.toLowerCase().includes(q));
      return matchKategori && matchSearch;
    });
  }, [ekskulList, selectedKategori, search]);

  return {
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
  };
}