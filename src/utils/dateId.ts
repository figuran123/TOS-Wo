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

const TIMEZONE_BY_ZONA: Record<ZonaWaktu, string> = {
  WIB: 'Asia/Jakarta',
  WITA: 'Asia/Makassar',
  WIT: 'Asia/Jayapura',
};

export function formatWaktuRealtimeIndonesia(
  date: Date,
  zona: ZonaWaktu = 'WIB'
): string {
  const timeZone = TIMEZONE_BY_ZONA[zona] || 'Asia/Jakarta';
  try {
    const parts = new Intl.DateTimeFormat('id-ID', {
      timeZone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);

    const get = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((p) => p.type === type)?.value ?? '';

    const weekday = get('weekday');
    const day = get('day');
    const month = get('month');
    const year = get('year');
    const hour = get('hour').padStart(2, '0');
    const minute = get('minute').padStart(2, '0');
    const second = get('second').padStart(2, '0');

    return `${weekday}, ${day} ${month} ${year} pukul ${hour}:${minute}:${second} ${zona}`;
  } catch {
    const hari = HARI_ID[date.getDay()];
    const d = date.getDate();
    const m = BULAN_ID[date.getMonth()];
    const y = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hari}, ${d} ${m} ${y} pukul ${hh}:${mm}:${ss} ${zona}`;
  }
}
