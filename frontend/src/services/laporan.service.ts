import { apiClient, ApiClientError } from './apiClient';
import {
  JenisLaporan,
  LaporanFilterParams,
  LaporanPreviewResponse,
} from '@/types/laporan.types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const buildLaporanQueryString = (params?: LaporanFilterParams) => {
  const query = new URLSearchParams();
  if (params?.ekstrakurikuler_id) {
    query.set('ekstrakurikuler_id', params.ekstrakurikuler_id);
  }
  if (params?.status) {
    query.set('status', params.status);
  }
  if (params?.tanggal_mulai) {
    query.set('tanggal_mulai', params.tanggal_mulai);
  }
  if (params?.tanggal_selesai) {
    query.set('tanggal_selesai', params.tanggal_selesai);
  }

  const qs = query.toString();
  return qs ? `?${qs}` : '';
};

const extractFilename = (
  contentDisposition: string | null,
  fallback: string
) => {
  if (!contentDisposition) return fallback;
  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1]);
  }
  const normalMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  if (normalMatch?.[1]) {
    return normalMatch[1];
  }
  return fallback;
};

const downloadExportFile = async (
  jenis: JenisLaporan,
  format: 'excel' | 'pdf',
  params?: LaporanFilterParams
) => {
  const qs = buildLaporanQueryString(params);
  const response = await fetch(
    `${API_BASE_URL}/laporan/${jenis}/export/${format}${qs}`,
    {
      method: 'GET',
      credentials: 'include',
    }
  );

  if (!response.ok) {
    const json = await response.json().catch(() => ({}));
    throw new ApiClientError(
      json.message ||
        `Gagal mengekspor laporan dalam format ${format.toUpperCase()}.`,
      response.status,
      json.errors || []
    );
  }

  const blob = await response.blob();
  const ext = format === 'excel' ? 'xlsx' : 'pdf';
  const fallbackName = `laporan-${jenis}-${new Date().toISOString().slice(0, 10)}.${ext}`;
  const filename = extractFilename(
    response.headers.get('Content-Disposition'),
    fallbackName
  );

  const objectUrl = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.URL.revokeObjectURL(objectUrl);
};

export const laporanService = {
  getPreview: (jenis: JenisLaporan, params?: LaporanFilterParams) => {
    const qs = buildLaporanQueryString(params);
    return apiClient<LaporanPreviewResponse>(`/laporan/${jenis}${qs}`, {
      method: 'GET',
    });
  },

  exportExcel: (jenis: JenisLaporan, params?: LaporanFilterParams) =>
    downloadExportFile(jenis, 'excel', params),

  exportPdf: (jenis: JenisLaporan, params?: LaporanFilterParams) =>
    downloadExportFile(jenis, 'pdf', params),
};