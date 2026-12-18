import { ZonaWaktu } from '../types/naskah';

const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const BULAN_ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatTanggalIndonesia(dateStr?: string): string {
  const date = parseLocalDate(dateStr);
  if (!date) return dateStr || '-';
  const d = date.getDate();
  const m = BULAN_ID[date.getMonth()];
  const y = date.getFullYear();
  return `${d} ${m} ${y}`;
}

export function formatHariTanggalIndonesia(dateStr?: string): string {
  const date = parseLocalDate(dateStr);
  if (!date) return dateStr || '-';
  const hari = HARI_ID[date.getDay()];
  const d = date.getDate();
  const m = BULAN_ID[date.getMonth()];
  const y = date.getFullYear();
  return `${hari}, ${d} ${m} ${y}`;
}

export function formatRentangHariTanggal(startStr?: string, endStr?: string): string {
  if (!startStr) return '-';
  if (!endStr || startStr === endStr) {
    return formatHariTanggalIndonesia(startStr);
  }
  return `${formatHariTanggalIndonesia(startStr)} s.d. ${formatHariTanggalIndonesia(endStr)}`;
}

export function getBulanRomawi(dateStr?: string): string {
  const date = parseLocalDate(dateStr) || new Date();
  return BULAN_ROMAWI[date.getMonth()] || 'I';
}

export function getTahun(dateStr?: string): string {
  const date = parseLocalDate(dateStr) || new Date();
  return String(date.getFullYear());
}

export function formatWaktuIndonesia(start?: string, end?: string, zona: ZonaWaktu = 'WIB'): string {
  if (!start && !end) return '-';
  const s = (start || '').replace(':', '.');
  const e = (end || '').replace(':', '.');
  if (s && e) {
    return `${s} – ${e} ${zona}`;
  }
  if (s) {
    return `${s} ${zona} s.d. Selesai`;
  }
  return `${e} ${zona}`;
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
