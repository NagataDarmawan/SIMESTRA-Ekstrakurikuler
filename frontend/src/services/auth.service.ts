import { apiClient } from './apiClient';
import { LoginPayload, UserProfile } from '@/types/auth.types';

export const authService = {
  login: (payload: LoginPayload) =>
    apiClient<UserProfile>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiClient<null>('/auth/logout', {
      method: 'POST',
    }),

  getMe: () =>
    apiClient<UserProfile>('/auth/me', {
      method: 'GET',
    }),
};