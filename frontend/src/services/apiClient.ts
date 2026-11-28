import { ApiFieldError, ApiResponse } from '@/types/auth.types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export class ApiClientError extends Error {
  statusCode: number;
  errors: ApiFieldError[];

  constructor(message: string, statusCode = 500, errors: ApiFieldError[] = []) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export async function apiClient<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`;
  const isFormData = options.body instanceof FormData;

  const headers: HeadersInit = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (!response.ok) {
      throw new ApiClientError(
        'Terjadi kesalahan pada server.',
        response.status
      );
    }
    return response as unknown as ApiResponse<T>;
  }

  const result: ApiResponse<T> = await response.json();

  if (!response.ok || result.success === false) {
    throw new ApiClientError(
      result.message || 'Permintaan gagal diproses.',
      response.status,
      result.errors || []
    );
  }

  return result;
}