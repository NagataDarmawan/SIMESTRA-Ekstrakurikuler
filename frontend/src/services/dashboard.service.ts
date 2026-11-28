import { apiClient } from './apiClient';
import { DashboardData } from '@/types/dashboard.types';

export const dashboardService = {
  getSummary: () =>
    apiClient<DashboardData>('/dashboard', {
      method: 'GET',
    }),
};