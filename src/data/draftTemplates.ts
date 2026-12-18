import {
  ActivityBundle,
  DataLembagaField,
  DocumentDraftTemplate,
  DocumentPayload,
  DocumentType,
  DraftTemplateFieldMeta,
  KustomPayload,
  LaporanPayload,
  MonevPayload,
  NotulenPayload,
  OpdProfile,
  SuratPermohonanPayload,
  SuratRekomendasiPayload,
  SuratTugasPayload,
  UndanganPayload,
  DaftarHadirPayload,
} from '../types/naskah';

export interface DocTypeTemplateSchema {
  docType: DocumentType;
  summary: string;
  dynamicFields: string[];
  staticFieldsMeta: DraftTemplateFieldMeta[];
}

export const AVAILABLE_TEMPLATE_TOKENS: Array<{
  token: string;
  label: string;
  desc: string;
}> = [
  { token: '{{nama_opd}}', label: 'Nama OPD', desc: 'Nama OPD pada profil aktif' },
  { token: '{{kota}}', label: 'Kota', desc: 'Kota penandatanganan OPD' },
  { token: '{{tahun}}', label: 'Tahun', desc: 'Tahun berjalan (mis. 2026)' },
  { token: '{{nama_kegiatan}}', label: 'Nama Kegiatan', desc: 'Dari Bundel Kegiatan (jika ada)' },
  { token: '{{hari_tanggal}}', label: 'Hari & Tanggal', desc: 'Jadwal kegiatan/surat' },
  { token: '{{waktu}}', label: 'Pukul/Waktu', desc: 'Waktu kegiatan dari bundel' },
  { token: '{{tempat}}', label: 'Tempat', desc: 'Lokasi kegiatan' },
];

export interface TokenResolveContext {
  opd: OpdProfile;
  tanggalSurat: string;
  activity?: ActivityBundle;
  hariTanggalLabel?: string;
  waktuLabel?: string;
  tempatLabel?: string;
}

export function resolveTemplateTokens(text: string, ctx: TokenResolveContext): string {
  if (!text) return text;
  const tahun = (ctx.tanggalSurat || new Date().toISOString().slice(0, 10)).slice(0, 4);
  const namaKegiatan = ctx.activity?.namaKegiatan || 'kegiatan kedinasan';
  const tempat = ctx.tempatLabel || ctx.activity?.tempat || `Ruang Rapat ${ctx.opd.namaOpd}`;
  const hariTanggal = ctx.hariTanggalLabel || '';
  const waktu = ctx.waktuLabel || '';

  return text
    .replace(/\{\{nama_opd\}\}/g, ctx.opd.namaOpd)
    .replace(/\{\{kota\}\}/g, ctx.opd.kotaTandaTangan || 'Tempat')
    .replace(/\{\{tahun\}\}/g, tahun)
    .replace(/\{\{nama_kegiatan\}\}/g, namaKegiatan)
    .replace(/\{\{hari_tanggal\}\}/g, hariTanggal)
    .replace(/\{\{waktu\}\}/g, waktu)
    .replace(/\{\{tempat\}\}/g, tempat);
}

export const DOC_TEMPLATE_SCHEMAS: Record<DocumentType, DocTypeTemplateSchema> = {
  undangan: {
    docType: 'undangan',
    summary:
      'Menyimpan sifat, lampiran, kalimat pembuka baku, catatan pakaian/kehadiran, kalimat penutup baku, dan tembusan standar.',
    dynamicFields: [
      'Perihal / Hal Undangan',
      'Tujuan (Yth.) & Kota',
      'Hari / Tanggal & Pukul',
      'Tempat Pelaksanaan',
      'Acara / Agenda & Lampiran Daftar Penerima',
    ],
    staticFieldsMeta: [
      {
        key: 'sifat',
        label: 'Sifat Surat Default',
        inputType: 'select',
        options: [
          { value: 'Biasa', label: 'Biasa' },
          { value: 'Penting', label: 'Penting' },
          { value: 'Segera', label: 'Segera' },
          { value: 'Rahasia', label: 'Rahasia' },
        ],
      },
      {
        key: 'lampiran',
        label: 'Lampiran Default',
        inputType: 'text',
        placeholder: '- atau 1 (satu) berkas',
      },
      {
        key: 'paragrafPembuka',
        label: 'Kalimat Pembuka Baku (Statis)',
        inputType: 'textarea',
        rows: 3,
        helpText: 'Mendukung variabel seperti {{nama_kegiatan}} atau {{nama_opd}}.',
      },
      {
        key: 'pakaianCatatan',
        label: 'Pakaian / Catatan Default',
        inputType: 'text',
        placeholder: 'Contoh: Pakaian Dinas Harian (PDH) yang berlaku.',
      },
      {
        key: 'paragrafPenutup',
        label: 'Kalimat Penutup Baku (Statis)',
        inputType: 'textarea',
        rows: 3,
      },
      {
        key: 'tembusan',
        label: 'Daftar Tembusan Default',
        inputType: 'list',
        placeholder: 'Contoh: Arsip.',
      },
    ],
  },

  surat_tugas: {
    docType: 'surat_tugas',
    summary:
      'Menyimpan judul naskah, dasar hukum tetap (seperti DPA/Peraturan), keterangan sumber anggaran baku, kalimat penutup baku, dan tembusan.',
    dynamicFields: [
      'Dasar Surat Tambahan (jika ada nomor rujukan khusus)',
      'Daftar Pegawai yang Ditugaskan (Kepada)',
      'Uraian & Tujuan Tugas',
      'Tanggal Mulai – Selesai & Lokasi Tugas',
    ],
    staticFieldsMeta: [
      {
        key: 'judulCustom',
        label: 'Judul Naskah Default',
        inputType: 'text',
        placeholder: 'SURAT TUGAS',
      },
      {
        key: 'dasarStatis',
        label: 'Poin Dasar Hukum Tetap (Terisi Otomatis)',
        inputType: 'list',
        placeholder: 'Contoh: Dokumen Pelaksanaan Anggaran (DPA) {{nama_opd}} TA {{tahun}};',
      },
      {
        key: 'keteranganAnggaran',
        label: 'Kalimat Keterangan Anggaran Baku',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'kalimatPenutup',
        label: 'Kalimat Penutup Baku Surat Tugas',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'tembusan',
        label: 'Daftar Tembusan Default',
        inputType: 'list',
      },
    ],
  },

  surat_permohonan: {
    docType: 'surat_permohonan',
    summary:
      'Menyimpan gaya kepala surat, label bagian baku, daftar baris data lembaga default, kalimat pembuka/tambahan/penutup baku, serta tembusan.',
    dynamicFields: [
      'Perihal & Tujuan (Yth.)',
      'Nomor Surat Dasar, Tanggal Dasar & Uraian Pertimbangan',
      'Isi / Nilai Data Lembaga Pemohon',
      'Poin Rincian Permohonan',
    ],
    staticFieldsMeta: [
      {
        key: 'formatMode',
        label: 'Gaya Kepala Surat Default',
        inputType: 'select',
        options: [
          { value: 'dinas_lengkap', label: 'Surat Dinas Lengkap (Sifat, Lampiran, Hal, Yth.)' },
          { value: 'judul_tengah', label: 'Judul Tengah (SURAT PERMOHONAN + Nomor)' },
        ],
      },
      {
        key: 'judulCustom',
        label: 'Judul Naskah (Mode Judul Tengah)',
        inputType: 'text',
      },
      {
        key: 'sifat',
        label: 'Sifat Surat Default',
        inputType: 'select',
        options: [
          { value: 'Biasa', label: 'Biasa' },
          { value: 'Penting', label: 'Penting' },
          { value: 'Segera', label: 'Segera' },
          { value: 'Rahasia', label: 'Rahasia' },
        ],
      },
      {
        key: 'lampiran',
        label: 'Lampiran Default',
        inputType: 'text',
      },
      {
        key: 'labelDasar',
        label: 'Label Bagian Dasar',
        inputType: 'text',
      },
      {
        key: 'labelDataLembaga',
        label: 'Label Bagian Data Lembaga',
        inputType: 'text',
      },
      {
        key: 'dataLembagaLabels',
        label: 'Nama Kolom Data Lembaga Default (Nilainya diisi dinamis)',
        inputType: 'list',
        placeholder: 'Contoh: Nama Lembaga / Unit Kerja',
      },
      {
        key: 'labelRincianPermohonan',
        label: 'Label Bagian Rincian Permohonan',
        inputType: 'text',
      },
      {
        key: 'kalimatPembukaBaku',
        label: 'Kalimat Pembuka Baku (Statis)',
        inputType: 'textarea',
        rows: 3,
      },
      {
        key: 'paragrafTambahan',
        label: 'Paragraf Keterangan Tambahan Default',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'kalimatPenutupBaku',
        label: 'Kalimat Penutup Baku (Statis)',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'tembusan',
        label: 'Daftar Tembusan Default',
        inputType: 'list',
      },
    ],
  },

  surat_rekomendasi: {
    docType: 'surat_rekomendasi',
    summary:
      'Menyimpan judul, poin dasar pertimbangan tetap, kalimat pembuka & penutup baku, struktur baris data lembaga, poin ketentuan rekomendasi standar, serta masa berlaku.',
    dynamicFields: [
      'Nomor Surat Permohonan Pemohon & Tanggal Dasar Surat',
      'Isi / Nilai Data Lembaga Penerima Rekomendasi',
      'Penyesuaian Khusus Poin Rekomendasi (jika perlu)',
    ],
    staticFieldsMeta: [
      {
        key: 'judulCustom',
        label: 'Judul Naskah Default',
        inputType: 'text',
      },
      {
        key: 'tampilkanTujuanBlock',
        label: 'Tampilkan Blok Tujuan (Kepada Yth.) secara Default',
        inputType: 'boolean',
      },
      {
        key: 'labelDasar',
        label: 'Label Bagian Dasar',
        inputType: 'text',
      },
      {
        key: 'dasarList',
        label: 'Poin Dasar Pertimbangan Baku',
        inputType: 'list',
      },
      {
        key: 'kalimatPembukaBaku',
        label: 'Kalimat Pembuka Baku (Statis)',
        inputType: 'textarea',
        rows: 3,
        helpText: 'Gunakan {{nama_opd}} agar otomatis mengikuti profil OPD aktif.',
      },
      {
        key: 'labelDataLembaga',
        label: 'Label Bagian Data Lembaga',
        inputType: 'text',
      },
      {
        key: 'dataLembagaLabels',
        label: 'Nama Kolom Data Lembaga Default (Nilainya diisi dinamis)',
        inputType: 'list',
      },
      {
        key: 'labelRincianRekomendasi',
        label: 'Label Bagian Rincian Rekomendasi',
        inputType: 'text',
      },
      {
        key: 'rincianRekomendasiList',
        label: 'Poin Ketentuan Rekomendasi Baku',
        inputType: 'list',
      },
      {
        key: 'masaBerlakuKetentuan',
        label: 'Kalimat Masa Berlaku & Ketentuan Peninjauan Baku',
        inputType: 'textarea',
        rows: 3,
      },
      {
        key: 'kalimatPenutupBaku',
        label: 'Kalimat Penutup Baku (Statis)',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'tembusan',
        label: 'Daftar Tembusan Default',
        inputType: 'list',
      },
    ],
  },

  daftar_hadir: {
    docType: 'daftar_hadir',
    summary:
      'Menyimpan format judul, mode pengisian peserta, jumlah baris kosong, mode tanda tangan zig-zag/lurus, kolom yang tampil, dan label penandatangan.',
    dynamicFields: [
      'Nama Acara / Kegiatan',
      'Hari / Tanggal, Waktu & Tempat',
      'Daftar Peserta (bila mode terisi)',
    ],
    staticFieldsMeta: [
      {
        key: 'judulFormat',
        label: 'Format Judul Default',
        inputType: 'select',
        options: [
          { value: 'DAFTAR HADIR', label: 'DAFTAR HADIR' },
          { value: 'DAFTAR HADIR RAPAT', label: 'DAFTAR HADIR RAPAT' },
          { value: 'DAFTAR HADIR KEGIATAN', label: 'DAFTAR HADIR KEGIATAN' },
        ],
      },
      {
        key: 'signatureMode',
        label: 'Mode Kolom Tanda Tangan',
        inputType: 'select',
        options: [
          { value: 'zigzag', label: 'Zig-Zag Ganjil-Genap (1. ... | 2. ...)' },
          { value: 'lurus', label: '1 Kolom Lurus' },
        ],
      },
      {
        key: 'jumlahBarisKosong',
        label: 'Jumlah Baris Kosong Default',
        inputType: 'text',
        placeholder: '15',
      },
      {
        key: 'penanggungJawabLabel',
        label: 'Label Penandatangan Bawah',
        inputType: 'select',
        options: [
          { value: 'Mengetahui,', label: 'Mengetahui,' },
          { value: 'Penanggung Jawab,', label: 'Penanggung Jawab,' },
        ],
      },
    ],
  },

  notulen: {
    docType: 'notulen',
    summary:
      'Menyimpan kalimat pembukaan rapat baku serta kerangka kalimat kesimpulan awal sehingga notulis cukup mengisi data rapat & poin pembahasan.',
    dynamicFields: [
      'Nama Sidang / Rapat, Tanggal, Waktu & Tempat',
      'Pimpinan Rapat, Notulis & Jumlah Peserta',
      'Poin Pembahasan & Keputusan Rapat',
      'Tabel Rencana Tindak Lanjut',
    ],
    staticFieldsMeta: [
      {
        key: 'pembukaan',
        label: 'Kalimat Pembukaan Rapat Baku (Statis)',
        inputType: 'textarea',
        rows: 3,
      },
      {
        key: 'keputusanKesimpulan',
        label: 'Template Kalimat Penutup / Kesimpulan Awal',
        inputType: 'textarea',
        rows: 3,
      },
    ],
  },

  laporan: {
    docType: 'laporan',
    summary:
      'Menyimpan format mode (Pengantar+Laporan atau Naratif), kalimat pengantar baku, dasar & maksud tujuan default, serta kalimat penutup laporan baku.',
    dynamicFields: [
      'Tujuan, Perihal & Judul Laporan',
      'Waktu & Tempat serta Pelaksana/Peserta',
      'Hasil Kegiatan, Kendala & Kesimpulan',
      'Lampiran Foto Dokumentasi',
    ],
    staticFieldsMeta: [
      {
        key: 'formatMode',
        label: 'Format Laporan Default',
        inputType: 'select',
        options: [
          { value: 'pengantar_dan_laporan', label: 'Surat Pengantar + Laporan' },
          { value: 'naratif', label: 'Laporan Naratif Langsung' },
        ],
      },
      {
        key: 'paragrafPengantar',
        label: 'Paragraf Pengantar Baku (Statis)',
        inputType: 'textarea',
        rows: 3,
      },
      {
        key: 'dasarPelaksanaan',
        label: 'Kalimat Dasar Pelaksanaan Default',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'maksudTujuan',
        label: 'Kalimat Maksud & Tujuan Default',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'penutup',
        label: 'Kalimat Penutup Laporan Baku (Statis)',
        inputType: 'textarea',
        rows: 2,
      },
    ],
  },

  monev: {
    docType: 'monev',
    summary:
      'Menyimpan mode penilaian default serta kalimat rekomendasi tindak lanjut awal.',
    dynamicFields: [
      'Objek Sasaran, Unit Sasaran, Alamat & Tanggal Kunjungan',
      'Tim Evaluator',
      'Skor / Status & Catatan Temuan Indikator',
      'Temuan Utama & Foto Bukti',
    ],
    staticFieldsMeta: [
      {
        key: 'modePenilaian',
        label: 'Mode Penilaian Default',
        inputType: 'select',
        options: [
          { value: 'status', label: 'Mode Status (Sesuai / Sebagian / Belum)' },
          { value: 'skor', label: 'Mode Skor Angka (1–4)' },
        ],
      },
      {
        key: 'rekomendasiTindakLanjut',
        label: 'Template Kalimat Rekomendasi Tindak Lanjut Baku',
        inputType: 'textarea',
        rows: 3,
      },
    ],
  },

  kustom: {
    docType: 'kustom',
    summary:
      'Menyimpan jenis naskah kustom default (Nota Dinas, Surat Edaran, dll.), judul dokumen, kalimat dasar, kerangka isi paragraf baku, dan tembusan.',
    dynamicFields: [
      'Hal / Perihal',
      'Kepada (Yth.) & di -',
      'Penyesuaian Bagian Isi Naskah',
      'Data Tabel Lampiran (jika diaktifkan)',
    ],
    staticFieldsMeta: [
      {
        key: 'presetJenis',
        label: 'Jenis Naskah Kustom Default',
        inputType: 'select',
        options: [
          { value: 'Nota Dinas', label: 'Nota Dinas' },
          { value: 'Surat Edaran', label: 'Surat Edaran' },
          { value: 'Surat Keterangan', label: 'Surat Keterangan' },
          { value: 'Berita Acara', label: 'Berita Acara' },
          { value: 'Surat Pengantar', label: 'Surat Pengantar' },
          { value: 'Blanko Bebas', label: 'Blanko Bebas' },
        ],
      },
      {
        key: 'judulDokumen',
        label: 'Judul Dokumen Default',
        inputType: 'text',
      },
      {
        key: 'sifat',
        label: 'Sifat Default',
        inputType: 'text',
      },
      {
        key: 'lampiran',
        label: 'Lampiran Default',
        inputType: 'text',
      },
      {
        key: 'dasar',
        label: 'Teks Dasar Default',
        inputType: 'textarea',
        rows: 2,
      },
      {
        key: 'isiParagraf',
        label: 'Kerangka Kalimat Isi Baku (Mendukung HTML/Paragraf)',
        inputType: 'textarea',
        rows: 4,
      },
      {
        key: 'tembusan',
        label: 'Daftar Tembusan Default',
        inputType: 'list',
      },
    ],
  },
};

export const DEFAULT_STATIC_TEMPLATES: DocumentDraftTemplate[] = [
  {
    id: 'tpl-default-undangan',
    docType: 'undangan',
    namaTemplate: 'Standar Baku Undangan Rapat OPD',
    deskripsi: 'Pembuka, penutup, catatan pakaian PDH, dan tembusan terisi otomatis.',
    isDefault: true,
    staticFields: {
      sifat: 'Penting',
      lampiran: '-',
      paragrafPembuka:
        'Dalam rangka pelaksanaan {{nama_kegiatan}}, dengan hormat kami mengharap kehadiran Bapak/Ibu/Saudara pada kegiatan yang akan dilaksanakan pada:',
      pakaianCatatan: 'Pakaian Dinas Harian (PDH) yang berlaku.',
      paragrafPenutup:
        'Mengingat pentingnya acara tersebut, dimohon kehadiran Bapak/Ibu/Saudara tepat pada waktunya. Atas perhatian dan kerja samanya kami ucapkan terima kasih.',
      tembusan: ['Arsip.'],
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-surat_tugas',
    docType: 'surat_tugas',
    namaTemplate: 'Standar Baku Surat Tugas OPD',
    deskripsi: 'Dasar DPA tahun anggaran berjalan, pembebanan anggaran, dan penutup otomatis.',
    isDefault: true,
    staticFields: {
      judulCustom: 'SURAT TUGAS',
      dasarStatis: ['Program Kerja dan DPA {{nama_opd}} Tahun Anggaran {{tahun}};'],
      keteranganAnggaran:
        'Segala biaya yang timbul akibat pelaksanaan tugas ini dibebankan pada DPA {{nama_opd}} Tahun Anggaran {{tahun}}.',
      kalimatPenutup:
        'Demikian Surat Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya setelah selesai melaksanakan tugas.',
      tembusan: ['Sekretaris Daerah (sebagai laporan);', 'Arsip.'],
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-surat_permohonan',
    docType: 'surat_permohonan',
    namaTemplate: 'Standar Baku Surat Permohonan',
    deskripsi: 'Label baku, kolom data lembaga, kalimat pembuka, dan penutup otomatis.',
    isDefault: true,
    staticFields: {
      formatMode: 'dinas_lengkap',
      judulCustom: 'SURAT PERMOHONAN',
      sifat: 'Penting',
      lampiran: '1 (satu) berkas',
      labelDasar: 'Dasar Surat / Rujukan',
      labelDataLembaga: 'Identitas Pemohon / Lembaga Terkait',
      dataLembagaLabels: [
        'Nama Lembaga / Unit Kerja',
        'Penanggung Jawab',
        'Alamat / Lokasi',
        'Nama Kegiatan / Keperluan',
      ],
      labelRincianPermohonan: 'Rincian Permohonan',
      kalimatPembukaBaku:
        'Dengan hormat, berdasarkan rujukan dan ketentuan tersebut di atas, bersama ini kami mengajukan permohonan fasilitasi/persetujuan sebagai berikut:',
      paragrafTambahan:
        'Sebagai bahan pertimbangan, bersama ini turut kami lampirkan dokumen pendukung dan jadwal pelaksanaan kegiatan dimaksud.',
      kalimatPenutupBaku:
        'Demikian surat permohonan ini kami sampaikan. Atas perhatian, dukungan, dan perkenan Bapak/Ibu, kami ucapkan terima kasih.',
      tembusan: ['Arsip.'],
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-surat_rekomendasi',
    docType: 'surat_rekomendasi',
    namaTemplate: 'Standar Baku Surat Rekomendasi Pemda',
    deskripsi: 'Kalimat pembuka, dasar verifikasi, kolom data lembaga, dan ketentuan berlaku siap pakai.',
    isDefault: true,
    staticFields: {
      judulCustom: 'SURAT REKOMENDASI',
      tampilkanTujuanBlock: false,
      labelDasar: 'Memperhatikan / Dasar Surat',
      dasarList: [
        'Hasil verifikasi administrasi dan peninjauan teknis oleh tim terkait sesuai ketentuan peraturan perundang-undangan yang berlaku.',
      ],
      kalimatPembukaBaku:
        'Yang bertanda tangan di bawah ini Kepala {{nama_opd}}, berdasarkan dasar surat di atas, dengan ini memberikan REKOMENDASI kepada:',
      labelDataLembaga: 'Data Lembaga / Penerima Rekomendasi',
      dataLembagaLabels: [
        'Nama Lembaga / Instansi',
        'Nama Pimpinan / Penanggung Jawab',
        'Alamat Lembaga',
        'Jenis Kegiatan / Keperluan',
      ],
      labelRincianRekomendasi: 'Dengan ketentuan / rincian rekomendasi sebagai berikut',
      rincianRekomendasiList: [
        'Lembaga/pemohon yang bersangkutan dinyatakan telah memenuhi persyaratan administratif dan teknis yang ditetapkan.',
        'Pelaksanaan kegiatan agar tetap berpedoman pada ketentuan peraturan perundang-undangan dan menjaga ketertiban umum.',
        'Wajib menyampaikan laporan hasil pelaksanaan kegiatan secara berkala kepada perangkat daerah penerbit rekomendasi.',
      ],
      masaBerlakuKetentuan:
        'Surat rekomendasi ini berlaku sejak tanggal ditetapkan sampai dengan selesainya rangkaian kegiatan dimaksud atau selama 6 (enam) bulan, dan dapat ditinjau kembali apabila di kemudian hari terdapat kekeliruan.',
      kalimatPenutupBaku:
        'Demikian Surat Rekomendasi ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.',
      tembusan: ['Sekretaris Daerah (sebagai laporan);', 'Arsip.'],
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-daftar_hadir',
    docType: 'daftar_hadir',
    namaTemplate: 'Standar Daftar Hadir Zig-Zag',
    deskripsi: 'Format daftar hadir zig-zag ganjil-genap dan penandatangan Mengetahui.',
    isDefault: true,
    staticFields: {
      judulFormat: 'DAFTAR HADIR',
      signatureMode: 'zigzag',
      jumlahBarisKosong: '15',
      penanggungJawabLabel: 'Mengetahui,',
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-notulen',
    docType: 'notulen',
    namaTemplate: 'Standar Notulen Rapat OPD',
    deskripsi: 'Kalimat pembukaan rapat dan template kesimpulan awal otomatis.',
    isDefault: true,
    staticFields: {
      pembukaan:
        'Rapat dibuka tepat pada pukul yang telah dijadwalkan oleh Pimpinan Rapat dengan menyampaikan maksud, tujuan, serta agenda pembahasan.',
      keputusanKesimpulan:
        'Seluruh peserta rapat menyepakati rencana aksi percepatan pelaksanaan kegiatan dan jadwal pemantauan berkala pada periode berikutnya.',
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-laporan',
    docType: 'laporan',
    namaTemplate: 'Standar Laporan Kegiatan (Pengantar + Laporan)',
    deskripsi: 'Paragraf pengantar baku, dasar pelaksanaan, dan kalimat penutup otomatis.',
    isDefault: true,
    staticFields: {
      formatMode: 'pengantar_dan_laporan',
      paragrafPengantar:
        'Dengan hormat, bersama ini kami sampaikan laporan hasil pelaksanaan kegiatan sebagaimana terlampir sebagai bahan pertanggungjawaban dan evaluasi pimpinan.',
      dasarPelaksanaan: 'DPA {{nama_opd}} Tahun Anggaran {{tahun}} dan penugasan pimpinan unit kerja.',
      maksudTujuan:
        'Melaksanakan kegiatan sesuai rencana kerja guna meningkatkan kualitas pelayanan dan tata kelola pemerintahan.',
      penutup:
        'Demikian laporan pelaksanaan kegiatan ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.',
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-monev',
    docType: 'monev',
    namaTemplate: 'Standar Instrumen Monev Kepatuhan',
    deskripsi: 'Mode status kepatuhan dan template kalimat rekomendasi tindak lanjut otomatis.',
    isDefault: true,
    staticFields: {
      modePenilaian: 'status',
      rekomendasiTindakLanjut:
        'Unit sasaran agar melengkapi berkas notulensi bertanda tangan serta mengunggah dokumen pendukung dalam batas waktu 7 (tujuh) hari kerja.',
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'tpl-default-kustom',
    docType: 'kustom',
    namaTemplate: 'Standar Nota Dinas Kustom',
    deskripsi: 'Kerangka Nota Dinas beserta kalimat pembuka-penutup baku siap isi hal & tujuan.',
    isDefault: true,
    staticFields: {
      presetJenis: 'Nota Dinas',
      judulDokumen: 'NOTA DINAS',
      sifat: 'Biasa',
      lampiran: '-',
      dasar: 'Disposisi Pimpinan dan Rencana Kerja Subbagian Tahun {{tahun}}.',
      isiParagraf:
        '<p>Dengan hormat, bersama ini kami sampaikan hal terkait pelaksanaan kegiatan kedinasan di lingkungan {{nama_opd}} sebagai bahan pertimbangan dan arahan lebih lanjut.</p><p>Demikian kami sampaikan, atas perhatian dan perkenan Bapak/Ibu kami ucapkan terima kasih.</p>',
      tembusan: ['Arsip.'],
    },
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

export function extractStaticFieldsFromPayload(
  docType: DocumentType,
  payload: DocumentPayload
): Record<string, unknown> {
  switch (docType) {
    case 'undangan': {
      const p = payload as UndanganPayload;
      return {
        sifat: p.sifat,
        lampiran: p.lampiran,
        paragrafPembuka: p.paragrafPembuka,
        pakaianCatatan: p.pakaianCatatan,
        paragrafPenutup: p.paragrafPenutup,
        tembusan: [...p.tembusan],
      };
    }
    case 'surat_tugas': {
      const p = payload as SuratTugasPayload;
      return {
        judulCustom: p.judulCustom || 'SURAT TUGAS',
        dasarStatis: [...p.dasarList],
        keteranganAnggaran: p.keteranganAnggaran,
        kalimatPenutup:
          p.kalimatPenutup ||
          'Demikian Surat Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya setelah selesai melaksanakan tugas.',
        tembusan: [...p.tembusan],
      };
    }
    case 'surat_permohonan': {
      const p = payload as SuratPermohonanPayload;
      return {
        formatMode: p.formatMode,
        judulCustom: p.judulCustom,
        sifat: p.sifat,
        lampiran: p.lampiran,
        labelDasar: p.labelDasar,
        labelDataLembaga: p.labelDataLembaga,
        dataLembagaLabels: p.dataLembaga.map((r) => r.label).filter(Boolean),
        labelRincianPermohonan: p.labelRincianPermohonan,
        kalimatPembukaBaku: p.kalimatPembukaBaku,
        paragrafTambahan: p.paragrafTambahan,
        kalimatPenutupBaku: p.kalimatPenutupBaku,
        tembusan: [...p.tembusan],
      };
    }
    case 'surat_rekomendasi': {
      const p = payload as SuratRekomendasiPayload;
      return {
        judulCustom: p.judulCustom,
        tampilkanTujuanBlock: p.tampilkanTujuanBlock,
        labelDasar: p.labelDasar,
        dasarList: [...p.dasarList],
        kalimatPembukaBaku: p.kalimatPembukaBaku,
        labelDataLembaga: p.labelDataLembaga,
        dataLembagaLabels: p.dataLembaga.map((r) => r.label).filter(Boolean),
        labelRincianRekomendasi: p.labelRincianRekomendasi,
        rincianRekomendasiList: [...p.rincianRekomendasiList],
        masaBerlakuKetentuan: p.masaBerlakuKetentuan,
        kalimatPenutupBaku: p.kalimatPenutupBaku,
        tembusan: [...p.tembusan],
      };
    }
    case 'daftar_hadir': {
      const p = payload as DaftarHadirPayload;
      return {
        judulFormat: p.judulFormat,
        signatureMode: p.signatureMode,
        jumlahBarisKosong: String(p.jumlahBarisKosong || 15),
        penanggungJawabLabel: p.penanggungJawabLabel,
      };
    }
    case 'notulen': {
      const p = payload as NotulenPayload;
      return {
        pembukaan: p.pembukaan,
        keputusanKesimpulan: p.keputusanKesimpulan,
      };
    }
    case 'laporan': {
      const p = payload as LaporanPayload;
      return {
        formatMode: p.formatMode,
        paragrafPengantar: p.paragrafPengantar,
        dasarPelaksanaan: p.dasarPelaksanaan,
        maksudTujuan: p.maksudTujuan,
        penutup: p.penutup,
      };
    }
    case 'monev': {
      const p = payload as MonevPayload;
      return {
        modePenilaian: p.modePenilaian,
        rekomendasiTindakLanjut: p.rekomendasiTindakLanjut,
      };
    }
    case 'kustom': {
      const p = payload as KustomPayload;
      return {
        presetJenis: p.presetJenis,
        judulDokumen: p.judulDokumen,
        sifat: p.sifat,
        lampiran: p.lampiran,
        dasar: p.dasar,
        isiParagraf: p.isiParagraf,
        tembusan: [...p.tembusan],
      };
    }
  }
}

function mergeDataLembagaByLabels(
  labels: string[] | undefined,
  existing: DataLembagaField[]
): DataLembagaField[] {
  if (!Array.isArray(labels) || labels.length === 0) return existing;
  return labels.map((lbl, idx) => {
    const matched =
      existing.find((item) => item.label.trim().toLowerCase() === lbl.trim().toLowerCase()) ||
      existing[idx];
    return {
      id: matched?.id || `lbg-${Date.now().toString(36)}-${idx}`,
      label: lbl,
      nilai: matched?.nilai || '',
    };
  });
}

export function applyStaticTemplateToPayload(
  docType: DocumentType,
  basePayload: DocumentPayload,
  template: DocumentDraftTemplate,
  ctx: TokenResolveContext,
  options?: { preserveActivityDasar?: boolean }
): DocumentPayload {
  const sf = template.staticFields || {};
  const r = (val: unknown, fallback = ''): string =>
    typeof val === 'string' ? resolveTemplateTokens(val, ctx) : fallback;
  const rList = (val: unknown, fallback: string[]): string[] =>
    Array.isArray(val)
      ? val.map((item) => resolveTemplateTokens(String(item || ''), ctx))
      : fallback;

  switch (docType) {
    case 'undangan': {
      const p = basePayload as UndanganPayload;
      return {
        ...p,
        sifat: (sf.sifat as UndanganPayload['sifat']) || p.sifat,
        lampiran: typeof sf.lampiran === 'string' ? sf.lampiran : p.lampiran,
        paragrafPembuka:
          typeof sf.paragrafPembuka === 'string'
            ? r(sf.paragrafPembuka, p.paragrafPembuka)
            : p.paragrafPembuka,
        pakaianCatatan:
          typeof sf.pakaianCatatan === 'string'
            ? r(sf.pakaianCatatan, p.pakaianCatatan)
            : p.pakaianCatatan,
        paragrafPenutup:
          typeof sf.paragrafPenutup === 'string'
            ? r(sf.paragrafPenutup, p.paragrafPenutup)
            : p.paragrafPenutup,
        tembusan: Array.isArray(sf.tembusan) ? rList(sf.tembusan, p.tembusan) : p.tembusan,
      };
    }

    case 'surat_tugas': {
      const p = basePayload as SuratTugasPayload;
      const staticDasar = Array.isArray(sf.dasarStatis)
        ? rList(sf.dasarStatis, p.dasarList).filter((d) => d.trim().length > 0)
        : p.dasarList;
      const mergedDasar =
        options?.preserveActivityDasar && ctx.activity
          ? [
              ...staticDasar,
              ...p.dasarList.filter((d) => !staticDasar.includes(d)),
            ]
          : staticDasar.length > 0
          ? staticDasar
          : p.dasarList;

      return {
        ...p,
        judulCustom: typeof sf.judulCustom === 'string' ? sf.judulCustom : p.judulCustom,
        dasarList: mergedDasar,
        keteranganAnggaran:
          typeof sf.keteranganAnggaran === 'string'
            ? r(sf.keteranganAnggaran, p.keteranganAnggaran)
            : p.keteranganAnggaran,
        kalimatPenutup:
          typeof sf.kalimatPenutup === 'string'
            ? r(sf.kalimatPenutup)
            : p.kalimatPenutup,
        tembusan: Array.isArray(sf.tembusan) ? rList(sf.tembusan, p.tembusan) : p.tembusan,
      };
    }

    case 'surat_permohonan': {
      const p = basePayload as SuratPermohonanPayload;
      const labels = Array.isArray(sf.dataLembagaLabels)
        ? (sf.dataLembagaLabels as string[]).filter((l) => l.trim().length > 0)
        : undefined;
      return {
        ...p,
        formatMode: (sf.formatMode as SuratPermohonanPayload['formatMode']) || p.formatMode,
        judulCustom: typeof sf.judulCustom === 'string' ? sf.judulCustom : p.judulCustom,
        sifat: typeof sf.sifat === 'string' ? sf.sifat : p.sifat,
        lampiran: typeof sf.lampiran === 'string' ? sf.lampiran : p.lampiran,
        labelDasar: typeof sf.labelDasar === 'string' ? sf.labelDasar : p.labelDasar,
        labelDataLembaga:
          typeof sf.labelDataLembaga === 'string' ? sf.labelDataLembaga : p.labelDataLembaga,
        dataLembaga: mergeDataLembagaByLabels(labels, p.dataLembaga),
        labelRincianPermohonan:
          typeof sf.labelRincianPermohonan === 'string'
            ? sf.labelRincianPermohonan
            : p.labelRincianPermohonan,
        kalimatPembukaBaku:
          typeof sf.kalimatPembukaBaku === 'string'
            ? r(sf.kalimatPembukaBaku, p.kalimatPembukaBaku)
            : p.kalimatPembukaBaku,
        paragrafTambahan:
          typeof sf.paragrafTambahan === 'string'
            ? r(sf.paragrafTambahan, p.paragrafTambahan)
            : p.paragrafTambahan,
        kalimatPenutupBaku:
          typeof sf.kalimatPenutupBaku === 'string'
            ? r(sf.kalimatPenutupBaku, p.kalimatPenutupBaku)
            : p.kalimatPenutupBaku,
        tembusan: Array.isArray(sf.tembusan) ? rList(sf.tembusan, p.tembusan) : p.tembusan,
      };
    }

    case 'surat_rekomendasi': {
      const p = basePayload as SuratRekomendasiPayload;
      const labels = Array.isArray(sf.dataLembagaLabels)
        ? (sf.dataLembagaLabels as string[]).filter((l) => l.trim().length > 0)
        : undefined;
      return {
        ...p,
        judulCustom: typeof sf.judulCustom === 'string' ? sf.judulCustom : p.judulCustom,
        tampilkanTujuanBlock:
          typeof sf.tampilkanTujuanBlock === 'boolean'
            ? sf.tampilkanTujuanBlock
            : p.tampilkanTujuanBlock,
        labelDasar: typeof sf.labelDasar === 'string' ? sf.labelDasar : p.labelDasar,
        dasarList: Array.isArray(sf.dasarList) ? rList(sf.dasarList, p.dasarList) : p.dasarList,
        kalimatPembukaBaku:
          typeof sf.kalimatPembukaBaku === 'string'
            ? r(sf.kalimatPembukaBaku, p.kalimatPembukaBaku)
            : p.kalimatPembukaBaku,
        labelDataLembaga:
          typeof sf.labelDataLembaga === 'string' ? sf.labelDataLembaga : p.labelDataLembaga,
        dataLembaga: mergeDataLembagaByLabels(labels, p.dataLembaga),
        labelRincianRekomendasi:
          typeof sf.labelRincianRekomendasi === 'string'
            ? sf.labelRincianRekomendasi
            : p.labelRincianRekomendasi,
        rincianRekomendasiList: Array.isArray(sf.rincianRekomendasiList)
          ? rList(sf.rincianRekomendasiList, p.rincianRekomendasiList)
          : p.rincianRekomendasiList,
        masaBerlakuKetentuan:
          typeof sf.masaBerlakuKetentuan === 'string'
            ? r(sf.masaBerlakuKetentuan, p.masaBerlakuKetentuan)
            : p.masaBerlakuKetentuan,
        kalimatPenutupBaku:
          typeof sf.kalimatPenutupBaku === 'string'
            ? r(sf.kalimatPenutupBaku, p.kalimatPenutupBaku)
            : p.kalimatPenutupBaku,
        tembusan: Array.isArray(sf.tembusan) ? rList(sf.tembusan, p.tembusan) : p.tembusan,
      };
    }

    case 'daftar_hadir': {
      const p = basePayload as DaftarHadirPayload;
      const blankNum = Number(sf.jumlahBarisKosong);
      return {
        ...p,
        judulFormat: (sf.judulFormat as DaftarHadirPayload['judulFormat']) || p.judulFormat,
        signatureMode: (sf.signatureMode as 'zigzag' | 'lurus') || p.signatureMode,
        jumlahBarisKosong: Number.isFinite(blankNum) && blankNum > 0 ? blankNum : p.jumlahBarisKosong,
        penanggungJawabLabel:
          (sf.penanggungJawabLabel as 'Mengetahui,' | 'Penanggung Jawab,') ||
          p.penanggungJawabLabel,
      };
    }

    case 'notulen': {
      const p = basePayload as NotulenPayload;
      return {
        ...p,
        pembukaan:
          typeof sf.pembukaan === 'string' ? r(sf.pembukaan, p.pembukaan) : p.pembukaan,
        keputusanKesimpulan:
          typeof sf.keputusanKesimpulan === 'string'
            ? r(sf.keputusanKesimpulan, p.keputusanKesimpulan)
            : p.keputusanKesimpulan,
      };
    }

    case 'laporan': {
      const p = basePayload as LaporanPayload;
      return {
        ...p,
        formatMode: (sf.formatMode as LaporanPayload['formatMode']) || p.formatMode,
        paragrafPengantar:
          typeof sf.paragrafPengantar === 'string'
            ? r(sf.paragrafPengantar, p.paragrafPengantar)
            : p.paragrafPengantar,
        dasarPelaksanaan:
          options?.preserveActivityDasar && ctx.activity?.dasarPelaksanaan
            ? p.dasarPelaksanaan
            : typeof sf.dasarPelaksanaan === 'string'
            ? r(sf.dasarPelaksanaan, p.dasarPelaksanaan)
            : p.dasarPelaksanaan,
        maksudTujuan:
          options?.preserveActivityDasar && ctx.activity?.deskripsiSingkat
            ? p.maksudTujuan
            : typeof sf.maksudTujuan === 'string'
            ? r(sf.maksudTujuan, p.maksudTujuan)
            : p.maksudTujuan,
        penutup: typeof sf.penutup === 'string' ? r(sf.penutup, p.penutup) : p.penutup,
      };
    }

    case 'monev': {
      const p = basePayload as MonevPayload;
      return {
        ...p,
        modePenilaian: (sf.modePenilaian as 'status' | 'skor') || p.modePenilaian,
        rekomendasiTindakLanjut:
          typeof sf.rekomendasiTindakLanjut === 'string'
            ? r(sf.rekomendasiTindakLanjut, p.rekomendasiTindakLanjut)
            : p.rekomendasiTindakLanjut,
      };
    }

    case 'kustom': {
      const p = basePayload as KustomPayload;
      return {
        ...p,
        presetJenis: (sf.presetJenis as KustomPayload['presetJenis']) || p.presetJenis,
        judulDokumen:
          typeof sf.judulDokumen === 'string' ? sf.judulDokumen : p.judulDokumen,
        sifat: typeof sf.sifat === 'string' ? sf.sifat : p.sifat,
        lampiran: typeof sf.lampiran === 'string' ? sf.lampiran : p.lampiran,
        dasar:
          options?.preserveActivityDasar && ctx.activity?.dasarPelaksanaan
            ? p.dasar
            : typeof sf.dasar === 'string'
            ? r(sf.dasar, p.dasar)
            : p.dasar,
        isiParagraf:
          typeof sf.isiParagraf === 'string' ? r(sf.isiParagraf, p.isiParagraf) : p.isiParagraf,
        tembusan: Array.isArray(sf.tembusan) ? rList(sf.tembusan, p.tembusan) : p.tembusan,
      };
    }
  }
}
