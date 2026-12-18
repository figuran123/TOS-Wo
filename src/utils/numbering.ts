import { DocumentRecord, DocumentType, NumberingFormatConfig } from '../types/naskah';
import { getBulanRomawi, getTahun } from './dateId';

export const DOC_TYPE_LABELS: Record<DocumentType, string> = {
  surat_tugas: 'Surat Tugas',
  surat_permohonan: 'Surat Permohonan',
  surat_rekomendasi: 'Surat Rekomendasi',
  daftar_hadir: 'Daftar Hadir',
  undangan: 'Surat Undangan',
  notulen: 'Notulen Rapat',
  laporan: 'Surat Laporan',
  monev: 'Monitoring & Evaluasi',
  kustom: 'Surat Lain / Kustom',
};

export const DOC_TYPE_SHORT_LABELS: Record<DocumentType, string> = {
  surat_tugas: 'Surat Tugas',
  surat_permohonan: 'Permohonan',
  surat_rekomendasi: 'Rekomendasi',
  daftar_hadir: 'Daftar Hadir',
  undangan: 'Undangan',
  notulen: 'Notulen',
  laporan: 'Laporan',
  monev: 'Monev',
  kustom: 'Kustom',
};

export function formatPadSequence(seq: number, padLength = 3): string {
  return String(Math.max(1, seq)).padStart(padLength, '0');
}

export function generateNomorSurat(params: {
  pattern: string;
  kodeKlasifikasi: string;
  sequenceNumber: number;
  unitCode: string;
  tanggalSurat: string;
}): string {
  const { pattern, kodeKlasifikasi, sequenceNumber, unitCode, tanggalSurat } = params;
  const bulanRomawi = getBulanRomawi(tanggalSurat);
  const tahun = getTahun(tanggalSurat);
  const noUrut = formatPadSequence(sequenceNumber, 3);

  return pattern
    .replace(/\{KODE\}/g, kodeKlasifikasi || '000')
    .replace(/\{NO_URUT\}/g, noUrut)
    .replace(/\{UNIT\}/g, unitCode || 'OPD')
    .replace(/\{BULAN_ROMAWI\}/g, bulanRomawi)
    .replace(/\{TAHUN\}/g, tahun);
}

export function getNextSequenceNumber(
  docType: DocumentType,
  tanggalSurat: string,
  documents: DocumentRecord[],
  config?: NumberingFormatConfig
): number {
  const tahun = getTahun(tanggalSurat);
  const baseStart = config?.startingNumberByYear?.[tahun] ?? 1;
  const sameTypeYearDocs = documents.filter(
    (d) => d.type === docType && getTahun(d.tanggalSurat) === tahun
  );

  if (sameTypeYearDocs.length === 0) {
    return baseStart;
  }

  const maxExisting = sameTypeYearDocs.reduce(
    (max, doc) => (doc.sequenceNumber > max ? doc.sequenceNumber : max),
    0
  );
  return Math.max(baseStart, maxExisting + 1);
}

export function findDuplicateNumber(params: {
  nomorSurat: string;
  sequenceNumber: number;
  docType: DocumentType;
  tanggalSurat: string;
  currentDocId: string;
  documents: DocumentRecord[];
}): { duplicateNomor: DocumentRecord | undefined; duplicateSeq: DocumentRecord | undefined } {
  const { nomorSurat, sequenceNumber, docType, tanggalSurat, currentDocId, documents } = params;
  const tahun = getTahun(tanggalSurat);
  const normalizedNomor = nomorSurat.trim().toLowerCase();

  const duplicateNomor = documents.find(
    (d) =>
      d.id !== currentDocId &&
      d.nomorSurat.trim().toLowerCase() === normalizedNomor &&
      normalizedNomor.length > 0
  );

  const duplicateSeq = documents.find(
    (d) =>
      d.id !== currentDocId &&
      d.type === docType &&
      getTahun(d.tanggalSurat) === tahun &&
      d.sequenceNumber === sequenceNumber
  );

  return { duplicateNomor, duplicateSeq };
}
