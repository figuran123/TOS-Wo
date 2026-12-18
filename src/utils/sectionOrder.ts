import { DocumentSectionId, DocumentType } from '../types/naskah';

export const SECTION_LABELS: Record<DocumentSectionId, string> = {
  kop_surat: 'Kop Surat Instansi',
  tanggal_atas: 'Tanggal Naskah (Kanan Atas)',
  judul_nomor: 'Judul Surat & Nomor',
  meta_sifat_hal: 'Blok Nomor / Sifat / Lampiran / Hal',
  tujuan_yth: 'Tujuan Surat (Kepada Yth.)',
  dasar_hukum: 'Dasar / Rujukan Surat',
  isi_naskah: 'Isi Pokok & Rincian Data',
  tanda_tangan: 'Blok Tanda Tangan / TTE',
  tembusan: 'Daftar Tembusan',
};

export const DEFAULT_SECTION_ORDER_BY_TYPE: Record<DocumentType, DocumentSectionId[]> = {
  undangan: [
    'kop_surat',
    'tanggal_atas',
    'meta_sifat_hal',
    'tujuan_yth',
    'isi_naskah',
    'tanda_tangan',
    'tembusan',
  ],
  surat_permohonan: [
    'kop_surat',
    'tanggal_atas',
    'judul_nomor',
    'meta_sifat_hal',
    'tujuan_yth',
    'dasar_hukum',
    'isi_naskah',
    'tanda_tangan',
    'tembusan',
  ],
  surat_rekomendasi: [
    'kop_surat',
    'tanggal_atas',
    'judul_nomor',
    'tujuan_yth',
    'dasar_hukum',
    'isi_naskah',
    'tanda_tangan',
    'tembusan',
  ],
  surat_tugas: [
    'kop_surat',
    'judul_nomor',
    'dasar_hukum',
    'isi_naskah',
    'tanda_tangan',
    'tembusan',
  ],
  kustom: [
    'kop_surat',
    'tanggal_atas',
    'judul_nomor',
    'meta_sifat_hal',
    'tujuan_yth',
    'dasar_hukum',
    'isi_naskah',
    'tanda_tangan',
    'tembusan',
  ],
  laporan: [
    'kop_surat',
    'tanggal_atas',
    'meta_sifat_hal',
    'tujuan_yth',
    'isi_naskah',
    'tanda_tangan',
  ],
  daftar_hadir: ['kop_surat', 'judul_nomor', 'isi_naskah', 'tanda_tangan'],
  notulen: ['kop_surat', 'judul_nomor', 'isi_naskah', 'tanda_tangan'],
  monev: ['kop_surat', 'judul_nomor', 'isi_naskah', 'tanda_tangan'],
};

export interface PemdaOrderPreset {
  id: string;
  nama: string;
  deskripsi: string;
  headerBlockStyle:
    | 'sejajar_kiri_kanan'
    | 'bawah_sifat_kiri'
    | 'bawah_sifat_indent'
    | 'bawah_sifat_kanan';
  order: DocumentSectionId[];
}

export const PEMDA_ORDER_PRESETS: PemdaOrderPreset[] = [
  {
    id: 'permendagri_2023',
    nama: 'Permendagri 1/2023 (Sejajar Samping)',
    deskripsi: 'Kop → Tanggal Atas → Sifat/Hal sejajar Yth. → Dasar → Isi → TTD → Tembusan',
    headerBlockStyle: 'sejajar_kiri_kanan',
    order: [
      'kop_surat',
      'tanggal_atas',
      'judul_nomor',
      'meta_sifat_hal',
      'tujuan_yth',
      'dasar_hukum',
      'isi_naskah',
      'tanda_tangan',
      'tembusan',
    ],
  },
  {
    id: 'tujuan_bawah_hal',
    nama: 'Tujuan di Bawah Sifat / Lampiran / Hal',
    deskripsi: 'Kop → Tanggal Atas → Sifat/Lampiran/Hal lalu Tujuan Yth. di bawahnya → Dasar → Isi',
    headerBlockStyle: 'bawah_sifat_kiri',
    order: [
      'kop_surat',
      'tanggal_atas',
      'judul_nomor',
      'meta_sifat_hal',
      'tujuan_yth',
      'dasar_hukum',
      'isi_naskah',
      'tanda_tangan',
      'tembusan',
    ],
  },
  {
    id: 'tujuan_sebelum_hal',
    nama: 'Tujuan Sebelum Blok Sifat / Hal',
    deskripsi: 'Kop → Tanggal Atas → Tujuan Yth. → Sifat/Lampiran/Hal → Dasar → Isi → TTD',
    headerBlockStyle: 'bawah_sifat_kiri',
    order: [
      'kop_surat',
      'tanggal_atas',
      'judul_nomor',
      'tujuan_yth',
      'meta_sifat_hal',
      'dasar_hukum',
      'isi_naskah',
      'tanda_tangan',
      'tembusan',
    ],
  },
  {
    id: 'judul_tengah_baku',
    nama: 'Format Judul Tengah (Rekomendasi / ST)',
    deskripsi: 'Kop → Judul & Nomor → Dasar → Isi & Data Lembaga → Tanggal & TTD → Tembusan',
    headerBlockStyle: 'bawah_sifat_kiri',
    order: [
      'kop_surat',
      'judul_nomor',
      'tujuan_yth',
      'dasar_hukum',
      'isi_naskah',
      'tanda_tangan',
      'tembusan',
    ],
  },
];

export function resolveSectionOrder(
  docType: DocumentType,
  customOrder?: DocumentSectionId[]
): DocumentSectionId[] {
  const defaults = DEFAULT_SECTION_ORDER_BY_TYPE[docType];
  if (!customOrder || customOrder.length === 0) return defaults;
  // Keep valid sections in custom order, append any defaults missing
  const validSet = new Set(defaults);
  const filtered = customOrder.filter((id) => validSet.has(id));
  const missing = defaults.filter((id) => !filtered.includes(id));
  return [...filtered, ...missing];
}
