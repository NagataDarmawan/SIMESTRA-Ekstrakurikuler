'use client';

import { useCallback, useEffect, useState } from 'react';
import { dashboardService } from '@/services/dashboard.service';
import { ApiClientError } from '@/services/apiClient';
import { DashboardData } from '@/types/dashboard.types';

export function useDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      const res = await dashboardService.getSummary();
      if (res.data) {
        setData(res.data);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : 'Gagal memuat ringkasan dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return {
    data,
    loading,
    errorMessage,
    refetch: fetchDashboard,
  };
}