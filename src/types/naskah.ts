export type DocumentType =
  | 'surat_tugas'
  | 'surat_permohonan'
  | 'surat_rekomendasi'
  | 'daftar_hadir'
  | 'undangan'
  | 'notulen'
  | 'laporan'
  | 'monev'
  | 'kustom';

export type DocumentSectionId =
  | 'kop_surat'
  | 'tanggal_atas'
  | 'judul_nomor'
  | 'meta_sifat_hal'
  | 'tujuan_yth'
  | 'dasar_hukum'
  | 'isi_naskah'
  | 'tanda_tangan'
  | 'tembusan';

export type DocumentStatus = 'draft' | 'final' | 'arsip';

export type PaperSize = 'A4' | 'F4';
export type PaperOrientation = 'portrait' | 'landscape';
export type ZonaWaktu = 'WIB' | 'WITA' | 'WIT';

export type KopLayoutMode =
  | 'standar_kiri_kanan'
  | 'logo_atas_tengah'
  | 'teks_saja'
  | 'gambar_kop_penuh'
  | 'tanpa_kop';

export type KopUnderlineStyle =
  | 'ganda_tebal_tipis'
  | 'ganda_sama'
  | 'tunggal'
  | 'tanpa_garis'
  | 'aksen_warna';

export type OfficialFont =
  | 'Times New Roman'
  | 'Bookman Old Style'
  | 'Cambria'
  | 'Garamond'
  | 'Georgia'
  | 'Arial'
  | 'Calibri'
  | 'Tahoma'
  | 'Verdana'
  | 'Helvetica'
  | 'Plus Jakarta Sans'
  | 'Public Sans'
  | 'Kustom';

export interface CustomFontAsset {
  id: string;
  name: string;
  dataUrl: string;
  fileName?: string;
}

export interface SavedKopAsset {
  id: string;
  nama: string;
  dataUrl: string;
  createdAt: string;
}

export type KopBannerFitMode = 'margin' | 'full_bleed';
export type KopBannerWidthUnit = 'pct' | 'cm' | 'mm';
export type KopBannerAlign = 'left' | 'center' | 'right';

export type SignatureVariant = 'langsung' | 'an' | 'plt' | 'plh' | 'ub';
export type SignatureLayout = 'kanan' | 'kiri' | 'tengah' | 'dua_kolom';

export type DraftNumberMode = 'kosong' | 'placeholder' | 'manual';
export type DraftDateMode = 'kosong' | 'placeholder' | 'manual';
export type DraftSignatureMode =
  | 'sembunyikan'
  | 'ruang_tte'
  | 'variabel_tte'
  | 'jabatan_saja'
  | 'lengkap_opsional';

export interface SignerPerson {
  nama: string;
  gelarDepan: string;
  gelarBelakang: string;
  nip: string;
  pangkatGolongan: string;
  jabatan: string;
}

export interface SignerConfig extends SignerPerson {
  variant: SignatureVariant;
  atasNamaJabatan: string;
  kotaTandaTangan: string;
}

export interface OpdKopTypography {
  kopMode: KopLayoutMode;
  kopAlign: 'center' | 'left';
  kopUnderlineStyle: KopUnderlineStyle;
  pemdaUppercase: boolean;
  opdUppercase: boolean;
  subUnitUppercase: boolean;
  pemdaBold: boolean;
  opdBold: boolean;
  kopLineHeight: number;
  kopBottomSpacingPt: number;
  kopFontFamily?: OfficialFont;
  kopCustomFontName?: string;
  kopCustomFontDataUrl?: string;
  kopBannerFit?: KopBannerFitMode;
  kopBannerWidthPct?: number;
  kopBannerWidthUnit?: KopBannerWidthUnit;
  kopBannerWidthValue?: number;
  kopBannerAlign?: KopBannerAlign;
  kopBannerShowUnderline?: boolean;
}

export interface OpdProfile {
  id: string;
  namaPemda: string;
  namaOpd: string;
  subUnit: string;
  alamat: string;
  teleponFaks: string;
  email: string;
  website: string;
  kodePos: string;
  kotaTandaTangan: string;
  zonaWaktu: ZonaWaktu;
  logoKiri: string; // base64 data URL
  logoKanan: string; // base64 data URL
  kopGambarPenuh: string; // base64 full banner header image aktif
  kopLibrary?: SavedKopAsset[]; // galeri gambar kop yang pernah diunggah
  logoKiriWidthMm: number;
  logoKananWidthMm: number;
  accentColor: string;
  formalBlackWhite: boolean;
  defaultFontFamily?: OfficialFont;
  customFonts?: CustomFontAsset[];
  kopStyle: OpdKopTypography;
  defaultSigner: SignerPerson;
}

export interface Employee {
  id: string;
  nama: string;
  nip: string;
  pangkatGolongan: string;
  jabatan: string;
  unitKerja: string;
  noHp?: string;
}

export interface ClassificationCode {
  id: string;
  kode: string;
  nama: string;
  keterangan: string;
  kategoriDefault?: DocumentType;
}

export interface ActivityBundle {
  id: string;
  namaKegiatan: string;
  kodeDasar: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  waktuMulai: string;
  waktuSelesai: string;
  tempat: string;
  dasarPelaksanaan: string;
  deskripsiSingkat: string;
  pesertaIds: string[];
  penanggungJawabId: string;
  createdAt: string;
  updatedAt: string;
}

export interface KopOverrideData {
  enabled: boolean;
  namaPemda: string;
  namaOpd: string;
  subUnit: string;
  alamat: string;
  teleponFaks: string;
  email: string;
  website: string;
  kodePos: string;
  kopGambarPenuh?: string;
}

export interface DocumentLayoutConfig {
  paperSize: PaperSize;
  orientation: PaperOrientation;
  margins: {
    top: number; // cm
    bottom: number; // cm
    left: number; // cm
    right: number; // cm
  };
  fontFamily: OfficialFont;
  customFontId?: string;
  customFontName?: string;
  customFontDataUrl?: string;
  kopFontFamily?: OfficialFont | 'ikuti_isi';
  kopCustomFontName?: string;
  kopCustomFontDataUrl?: string;
  fontSizes: {
    pemda: number; // pt
    opd: number; // pt
    alamat: number; // pt
    judul: number; // pt
    isi: number; // pt
  };
  lineSpacing: 1.0 | 1.15 | 1.5 | 2.0;
  paragraphSpacingPt: number;
  textAlign: 'justify' | 'left';
  firstLineIndentCm: number;
  headerBlockStyle:
    | 'sejajar_kiri_kanan'
    | 'bertumpuk_kiri'
    | 'bawah_sifat_kiri'
    | 'bawah_sifat_indent'
    | 'bawah_sifat_kanan';
  tujuanPrefixMode?: 'kepada_yth' | 'yth_saja';
  datePosition: 'kanan_atas' | 'kanan_bawah' | 'sembunyikan';
  kopMode: KopLayoutMode;
  kopAlign: 'center' | 'left';
  kopUnderlineStyle: KopUnderlineStyle;
  kopLineHeight: number;
  kopBottomSpacingPt: number;
  kopBannerFit?: KopBannerFitMode;
  kopBannerWidthPct?: number;
  kopBannerWidthUnit?: KopBannerWidthUnit;
  kopBannerWidthValue?: number;
  kopBannerAlign?: KopBannerAlign;
  kopBannerShowUnderline?: boolean;
  kopBannerDataUrl?: string;
  kopOverride: KopOverrideData;
  accentColor: string;
  formalBlackWhite: boolean;
  showKop: boolean;
  showFooterAlamat: boolean;
  showNomorHalaman: boolean;
  showTembusan: boolean;
  showParafKoordinasi: boolean;
  watermarkText: string;
  signatureLayout: SignatureLayout;
  signatureWidthCm: number;
  showStampSpace: boolean;
  sectionOrder?: DocumentSectionId[];
  hiddenSections?: DocumentSectionId[];
}

export interface DesignPreset {
  id: string;
  nama: string;
  deskripsi: string;
  config: DocumentLayoutConfig;
  createdAt: string;
}

export interface NumberingFormatConfig {
  docType: DocumentType;
  pattern: string;
  unitCode: string;
  defaultKode: string;
  startingNumberByYear: Record<string, number>;
}

export interface DraftExternalDefaults {
  defaultNumberMode: DraftNumberMode;
  defaultDateMode: DraftDateMode;
  defaultSignatureMode: DraftSignatureMode;
  nomorPlaceholder: string;
  tanggalPlaceholder: string;
  tteJabatanVar: string;
  tteSignVar: string;
  tteNamaVar: string;
  tteNipVar: string;
}

// 1) Surat Tugas
export interface SuratTugasRecipient {
  id: string;
  employeeId?: string;
  nama: string;
  nip: string;
  pangkatGolongan: string;
  jabatan: string;
}

export interface SuratTugasPayload {
  judulCustom?: string;
  dasarList: string[];
  penerimaList: SuratTugasRecipient[];
  uraianTugas: string;
  tujuanTugas: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  lokasi: string;
  keteranganAnggaran: string;
  kalimatPenutup?: string;
  tembusan: string[];
}

// 2) Daftar Hadir
export interface DaftarHadirAttendee {
  id: string;
  nama: string;
  jenisKelamin?: '' | 'L' | 'P';
  nipJabatan: string;
  instansi: string;
  noHp: string;
  keterangan: string;
}

export interface DaftarHadirPayload {
  judulFormat: 'DAFTAR HADIR' | 'DAFTAR HADIR RAPAT' | 'DAFTAR HADIR KEGIATAN';
  acara: string;
  hariTanggal: string;
  waktu: string;
  tempat: string;
  modePeserta: 'otomatis' | 'kosong';
  pesertaList: DaftarHadirAttendee[];
  jumlahBarisKosong: number;
  signatureMode: 'zigzag' | 'lurus';
  columns: {
    jenisKelamin?: boolean;
    nipJabatan: boolean;
    instansi: boolean;
    noHp: boolean;
    keterangan?: boolean;
  };
  penanggungJawabLabel: 'Mengetahui,' | 'Penanggung Jawab,';
}

// 3) Surat Undangan
export interface UndanganRecipientItem {
  id: string;
  namaJabatan: string;
  instansi: string;
}

export interface UndanganPayload {
  sifat: 'Biasa' | 'Penting' | 'Segera' | 'Rahasia';
  lampiran: string;
  hal: string;
  tujuanYth: string;
  tujuanDi: string;
  gunakanLampiranPenerima: boolean;
  daftarPenerimaLampiran: UndanganRecipientItem[];
  paragrafPembuka: string;
  hariTanggal: string;
  waktu: string;
  tempat: string;
  agenda: string;
  pakaianCatatan: string;
  paragrafPenutup: string;
  tembusan: string[];
}

// 4) Notulen Rapat
export interface NotulenFollowUp {
  id: string;
  pokokMasalah: string;
  tindakLanjut: string;
  pic: string;
  batasWaktu: string;
  status: 'Belum' | 'Proses' | 'Selesai';
}

export interface NotulenPayload {
  acara: string;
  hariTanggal: string;
  waktu: string;
  tempat: string;
  pimpinanRapat: string;
  notulis: string;
  jumlahPeserta: string;
  pembukaan: string;
  pembahasan: string;
  keputusanKesimpulan: string;
  tindakLanjut: NotulenFollowUp[];
  pimpinanTtd: { nama: string; nip: string; jabatan: string };
  notulisTtd: { nama: string; nip: string; jabatan: string };
}

// 5) Surat Laporan
export interface FotoLampiranItem {
  id: string;
  dataUrl: string;
  caption: string;
}

export interface LaporanPayload {
  formatMode: 'naratif' | 'pengantar_dan_laporan';
  tujuanSurat: string;
  perihalPengantar: string;
  paragrafPengantar: string;
  judulLaporan: string;
  dasarPelaksanaan: string;
  maksudTujuan: string;
  waktuTempat: string;
  pelaksanaPeserta: string;
  hasilKegiatan: string;
  kendalaSolusi: string;
  kesimpulanSaran: string;
  penutup: string;
  dokumentasiFoto: FotoLampiranItem[];
}

// 6) Monitoring & Evaluasi
export type MonevStatus = 'Sesuai' | 'Sebagian' | 'Belum Sesuai' | 'Tidak Berlaku';

export interface MonevItem {
  id: string;
  indikator: string;
  status: MonevStatus;
  skor: number; // 1-4
  catatan: string;
}

export interface MonevCategory {
  id: string;
  namaKategori: string;
  items: MonevItem[];
}

export interface MonevPayload {
  objekSasaran: string;
  alamatLokasi: string;
  unitSasaran: string;
  tanggalKunjungan: string;
  timEvaluator: string[];
  modePenilaian: 'status' | 'skor';
  instrumenKategori: MonevCategory[];
  temuanUtama: string;
  rekomendasiTindakLanjut: string;
  fotoBukti: FotoLampiranItem[];
  pihakDimonev: { nama: string; nip: string; jabatan: string };
  ketuaTimMonev: { nama: string; nip: string; jabatan: string };
}

// 7) Surat Lain / Kustom
export type KustomPresetType =
  | 'Nota Dinas'
  | 'Surat Edaran'
  | 'Surat Keterangan'
  | 'Berita Acara'
  | 'Surat Pengantar'
  | 'Blanko Bebas';

export interface KustomPayload {
  presetJenis: KustomPresetType;
  judulDokumen: string;
  blocks: {
    showNomor: boolean;
    showSifat: boolean;
    showLampiran: boolean;
    showHal: boolean;
    showKepada: boolean;
    showDasar: boolean;
    showTembusan: boolean;
    showLampiranTabel: boolean;
  };
  sifat: string;
  lampiran: string;
  hal: string;
  kepadaYth: string;
  kepadaDi: string;
  dasar: string;
  isiParagraf: string; // HTML from simple rich-text editor
  lampiranTabelJudul: string;
  lampiranTabelHeaders: string[];
  lampiranTabelRows: string[][];
  tembusan: string[];
}

export interface DataLembagaField {
  id: string;
  label: string;
  nilai: string;
}

// 8) Surat Permohonan
export interface SuratPermohonanPayload {
  formatMode: 'dinas_lengkap' | 'judul_tengah';
  judulCustom: string;
  sifat: string;
  lampiran: string;
  hal: string;
  tujuanYth: string;
  tujuanDi: string;
  labelDasar: string;
  nomorDasarSurat: string;
  tanggalDasarSurat: string;
  uraianDasar: string;
  labelDataLembaga: string;
  dataLembaga: DataLembagaField[];
  labelRincianPermohonan: string;
  kalimatPembukaBaku: string;
  rincianPermohonanList: string[];
  paragrafTambahan: string;
  kalimatPenutupBaku: string;
  tembusan: string[];
}

// 9) Surat Rekomendasi
export interface SuratRekomendasiPayload {
  judulCustom: string;
  tampilkanTujuanBlock: boolean;
  tujuanYth: string;
  tujuanDi: string;
  labelDasar: string;
  nomorDasarSurat: string;
  tanggalDasarSurat: string;
  dasarList: string[];
  kalimatPembukaBaku: string;
  labelDataLembaga: string;
  dataLembaga: DataLembagaField[];
  labelRincianRekomendasi: string;
  rincianRekomendasiList: string[];
  masaBerlakuKetentuan: string;
  kalimatPenutupBaku: string;
  tembusan: string[];
}

export type DocumentPayload =
  | SuratTugasPayload
  | SuratPermohonanPayload
  | SuratRekomendasiPayload
  | DaftarHadirPayload
  | UndanganPayload
  | NotulenPayload
  | LaporanPayload
  | MonevPayload
  | KustomPayload;

export type DraftTemplateFieldType =
  | 'text'
  | 'textarea'
  | 'list'
  | 'select'
  | 'boolean'
  | 'richtext';

export interface DraftTemplateFieldMeta {
  key: string;
  label: string;
  inputType: DraftTemplateFieldType;
  helpText?: string;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
  rows?: number;
}

export interface DocumentDraftTemplate {
  id: string;
  docType: DocumentType;
  namaTemplate: string;
  deskripsi: string;
  isDefault: boolean;
  staticFields: Record<string, unknown>;
  layoutOverrides?: Partial<
    Pick<
      DocumentLayoutConfig,
      'headerBlockStyle' | 'tujuanPrefixMode' | 'datePosition' | 'sectionOrder' | 'hiddenSections'
    >
  >;
  updatedAt: string;
}

export interface DocumentRecord {
  id: string;
  type: DocumentType;
  status: DocumentStatus;
  templateId?: string;
  activityBundleId?: string;
  opdProfileId: string;
  title: string;
  draftNumberMode: DraftNumberMode;
  draftDateMode: DraftDateMode;
  draftSignatureMode: DraftSignatureMode;
  nomorSurat: string;
  nomorPlaceholderText: string;
  tanggalPlaceholderText: string;
  sequenceNumber: number;
  kodeKlasifikasi: string;
  tanggalSurat: string; // YYYY-MM-DD
  ttePlaceholders: {
    jabatanVar: string;
    signVar: string;
    namaVar: string;
    nipVar: string;
  };
  layout: DocumentLayoutConfig;
  signature: SignerConfig;
  payload: DocumentPayload;
  createdAt: string;
  updatedAt: string;
}

export interface AppBackupData {
  version: number;
  exportedAt: string;
  opdProfiles: OpdProfile[];
  activeOpdId: string;
  employees: Employee[];
  classifications: ClassificationCode[];
  activities: ActivityBundle[];
  documents: DocumentRecord[];
  presets: DesignPreset[];
  numberingConfigs: Record<DocumentType, NumberingFormatConfig>;
  draftDefaults?: DraftExternalDefaults;
  draftTemplates?: DocumentDraftTemplate[];
}

export type PolishMode = 'baku' | 'ringkas' | 'kembangkan' | 'koreksi';
