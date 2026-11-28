'use client';

import { useCallback, useEffect, useState } from 'react';
import { publicService } from '@/services/public.service';
import { PublicEkskulDetail } from '@/types/public.types';
import { ApiClientError } from '@/services/apiClient';

export function usePublicEkskulDetail(id: number) {
  const [detail, setDetail] = useState<PublicEkskulDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id || Number.isNaN(id)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setNotFound(false);
      const res = await publicService.getEkskulDetail(id);
      if (res.data) setDetail(res.data);
    } catch (err: unknown) {
      if (err instanceof ApiClientError && err.statusCode === 404) {
        setNotFound(true);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return { detail, loading, notFound };
}