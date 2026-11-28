'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { UserProfile } from '@/types/auth.types';

interface UseAuthOptions {
  redirectIfUnauthenticated?: boolean;
}

export function useAuth({ redirectIfUnauthenticated = false }: UseAuthOptions = {}) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      setLoading(true);
      const res = await authService.getMe();
      setUser(res.data ?? null);
      return res.data ?? null;
    } catch {
      setUser(null);
      if (redirectIfUnauthenticated) {
        router.replace('/login');
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [redirectIfUnauthenticated, router]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      router.replace('/login');
    }
  };

  return {
    user,
    loading,
    refetchUser: fetchCurrentUser,
    logout,
  };
}