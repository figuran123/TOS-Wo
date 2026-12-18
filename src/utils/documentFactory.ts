import {
  ActivityBundle,
  ClassificationCode,
  DaftarHadirPayload,
  DocumentDraftTemplate,
  DocumentLayoutConfig,
  DocumentRecord,
  DocumentType,
  DraftExternalDefaults,
  Employee,
  KustomPayload,
  LaporanPayload,
  MonevPayload,
  NotulenPayload,
  NumberingFormatConfig,
  OpdProfile,
  SignerConfig,
  SuratPermohonanPayload,
  SuratRekomendasiPayload,
  SuratTugasPayload,
  UndanganPayload,
} from '../types/naskah';
import { DEFAULT_DRAFT_DEFAULTS, DEFAULT_LAYOUT_CONFIG } from '../data/seed';
import { applyStaticTemplateToPayload } from '../data/draftTemplates';
import {
  formatRentangHariTanggal,
  formatWaktuIndonesia,
  todayIsoDate,
} from './dateId';
import { DOC_TYPE_LABELS } from './numbering';

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function buildSignerFromOpd(opd: OpdProfile): SignerConfig {
  return {
    variant: 'langsung',
    atasNamaJabatan: '',
    kotaTandaTangan: opd.kotaTandaTangan || 'Nusantara',
    nama: opd.defaultSigner.nama,
    gelarDepan: opd.defaultSigner.gelarDepan,
    gelarBelakang: opd.defaultSigner.gelarBelakang,
    nip: opd.defaultSigner.nip,
    pangkatGolongan: opd.defaultSigner.pangkatGolongan,
    jabatan: opd.defaultSigner.jabatan,
  };
}

export function formatFullNameWithTitle(p: {
  gelarDepan?: string;
  nama: string;
  gelarBelakang?: string;
}): string {
  const depan = p.gelarDepan?.trim();
  const belakang = p.gelarBelakang?.trim();
  let full = p.nama.trim();
  if (depan) full = `${depan} ${full}`;
  if (belakang) full = `${full}, ${belakang}`;
  return full;
}

export function resolveDraftNomor(doc: DocumentRecord): string {
  if (doc.draftNumberMode === 'kosong') return '';
  if (doc.draftNumberMode === 'placeholder') {
    return doc.nomorPlaceholderText || '${nomor_naskah}';
  }
  return doc.nomorSurat || '';
}

export function resolveDraftTanggal(doc: DocumentRecord, formattedManualDate: string): string {
  if (doc.draftDateMode === 'kosong') return '';
  if (doc.draftDateMode === 'placeholder') {
    return doc.tanggalPlaceholderText || '${tanggal_naskah}';
  }
  return formattedManualDate;
}

export function createDocumentRecord(params: {
  docType: DocumentType;
  opd: OpdProfile;
  employees: Employee[];
  classifications: ClassificationCode[];
  numberingConfigs: Record<DocumentType, NumberingFormatConfig>;
  existingDocuments: DocumentRecord[];
  draftDefaults?: DraftExternalDefaults;
  activity?: ActivityBundle;
  customLayout?: DocumentLayoutConfig;
  template?: DocumentDraftTemplate;
}): DocumentRecord {
  const {
    docType,
    opd,
    employees,
    classifications,
    numberingConfigs,
    draftDefaults = DEFAULT_DRAFT_DEFAULTS,
    activity,
    customLayout,
    template,
  } = params;

  const tanggalSurat = todayIsoDate();
  const numCfg = numberingConfigs[docType];
  const matchedClass = classifications.find((c) => c.kategoriDefault === docType);
  const kodeKlasifikasi = numCfg?.defaultKode || matchedClass?.kode || '000.1';

  const primaryCustomFont = opd.customFonts?.[0];
  const layout: DocumentLayoutConfig = customLayout
    ? JSON.parse(JSON.stringify(customLayout))
    : {
        ...DEFAULT_LAYOUT_CONFIG,
        fontFamily: opd.defaultFontFamily || DEFAULT_LAYOUT_CONFIG.fontFamily,
        customFontId:
          opd.defaultFontFamily === 'Kustom' ? primaryCustomFont?.id : undefined,
        customFontName:
          opd.defaultFontFamily === 'Kustom' ? primaryCustomFont?.name : undefined,
        customFontDataUrl:
          opd.defaultFontFamily === 'Kustom' ? primaryCustomFont?.dataUrl : undefined,
        kopFontFamily: opd.kopStyle?.kopFontFamily || 'ikuti_isi',
        kopCustomFontName: opd.kopStyle?.kopCustomFontName,
        kopCustomFontDataUrl: opd.kopStyle?.kopCustomFontDataUrl,
        kopMode: opd.kopStyle?.kopMode || 'standar_kiri_kanan',
        kopAlign: opd.kopStyle?.kopAlign || 'center',
        kopUnderlineStyle: opd.kopStyle?.kopUnderlineStyle || 'ganda_tebal_tipis',
        kopLineHeight: opd.kopStyle?.kopLineHeight || 1.2,
        kopBottomSpacingPt: opd.kopStyle?.kopBottomSpacingPt ?? 10,
        kopBannerFit: opd.kopStyle?.kopBannerFit || 'margin',
        kopBannerWidthPct: opd.kopStyle?.kopBannerWidthPct ?? 100,
        kopBannerWidthUnit: opd.kopStyle?.kopBannerWidthUnit || 'pct',
        kopBannerWidthValue:
          opd.kopStyle?.kopBannerWidthValue ?? opd.kopStyle?.kopBannerWidthPct ?? 100,
        kopBannerAlign: opd.kopStyle?.kopBannerAlign || 'center',
        kopBannerShowUnderline: opd.kopStyle?.kopBannerShowUnderline ?? false,
        accentColor: opd.accentColor,
        formalBlackWhite: opd.formalBlackWhite,
        ...(docType === 'monev'
          ? {
              orientation: 'landscape' as const,
              margins: { top: 1.5, bottom: 1.5, left: 1.8, right: 1.8 },
            }
          : {}),
      };

  const selectedEmployees = activity
    ? employees.filter((e) => activity.pesertaIds.includes(e.id))
    : employees.slice(0, 2);

  const penanggungJawab = activity
    ? employees.find((e) => e.id === activity.penanggungJawabId)
    : employees[0];

  const actDateLabel = activity
    ? formatRentangHariTanggal(activity.tanggalMulai, activity.tanggalSelesai)
    : formatRentangHariTanggal(tanggalSurat, tanggalSurat);

  const actTimeLabel = activity
    ? formatWaktuIndonesia(activity.waktuMulai, activity.waktuSelesai, opd.zonaWaktu)
    : `09.00 ${opd.zonaWaktu} s.d. Selesai`;

  const actPlace = activity?.tempat || `Ruang Rapat ${opd.namaOpd}`;

  let title = `Draf ${DOC_TYPE_LABELS[docType]}`;
  if (activity) {
    title = `Draf ${DOC_TYPE_LABELS[docType]} — ${activity.namaKegiatan}`;
  }

  let payload: DocumentRecord['payload'];

  switch (docType) {
    case 'surat_tugas': {
      const p: SuratTugasPayload = {
        judulCustom: 'SURAT TUGAS',
        dasarList: activity
          ? [
              ...(activity.kodeDasar ? [`Surat/Dasar Nomor ${activity.kodeDasar};`] : []),
              activity.dasarPelaksanaan,
            ]
          : [
              `Program Kerja ${opd.namaOpd} Tahun Anggaran ${tanggalSurat.slice(0, 4)};`,
            ],
        penerimaList: selectedEmployees.map((emp) => ({
          id: createId('rec'),
          employeeId: emp.id,
          nama: emp.nama,
          nip: emp.nip,
          pangkatGolongan: emp.pangkatGolongan,
          jabatan: emp.jabatan,
        })),
        uraianTugas: activity
          ? `Melaksanakan kegiatan ${activity.namaKegiatan} sesuai jadwal dan ketentuan yang berlaku.`
          : 'Melaksanakan koordinasi dan pendampingan teknis pelaksanaan tugas kedinasan.',
        tujuanTugas: activity?.deskripsiSingkat || 'Mendukung kelancaran pencapaian kinerja perangkat daerah.',
        tanggalMulai: activity?.tanggalMulai || tanggalSurat,
        tanggalSelesai: activity?.tanggalSelesai || tanggalSurat,
        lokasi: actPlace,
        keteranganAnggaran: `Segala biaya yang timbul akibat pelaksanaan tugas ini dibebankan pada DPA ${opd.namaOpd} Tahun Anggaran ${tanggalSurat.slice(0, 4)}.`,
        kalimatPenutup:
          'Demikian Surat Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya setelah selesai melaksanakan tugas.',
        tembusan: ['Sekretaris Daerah (sebagai laporan);', 'Arsip.'],
      };
      payload = p;
      break;
    }

    case 'daftar_hadir': {
      const p: DaftarHadirPayload = {
        judulFormat: 'DAFTAR HADIR',
        acara: activity?.namaKegiatan || 'Rapat Koordinasi Internal Perangkat Daerah',
        hariTanggal: actDateLabel,
        waktu: actTimeLabel,
        tempat: actPlace,
        modePeserta: selectedEmployees.length > 0 ? 'otomatis' : 'kosong',
        pesertaList: selectedEmployees.map((emp) => ({
          id: createId('dh'),
          nama: emp.nama,
          jenisKelamin: '',
          nipJabatan: `${emp.nip} / ${emp.jabatan}`,
          instansi: emp.unitKerja || opd.namaOpd,
          noHp: emp.noHp || '',
          keterangan: '',
        })),
        jumlahBarisKosong: 15,
        signatureMode: 'zigzag',
        columns: {
          jenisKelamin: true,
          nipJabatan: true,
          instansi: true,
          noHp: false,
          keterangan: false,
        },
        penanggungJawabLabel: 'Mengetahui,',
      };
      payload = p;
      break;
    }

    case 'undangan': {
      const p: UndanganPayload = {
        sifat: 'Penting',
        lampiran: '-',
        hal: activity
          ? `Undangan ${activity.namaKegiatan}`
          : 'Undangan Rapat Koordinasi Kedinasan',
        tujuanYth: 'Para Kepala Bidang dan Pejabat Fungsional terkait',
        tujuanDi: opd.kotaTandaTangan || 'Tempat',
        gunakanLampiranPenerima: selectedEmployees.length > 4,
        daftarPenerimaLampiran: selectedEmployees.map((emp) => ({
          id: createId('und'),
          namaJabatan: `${emp.nama} (${emp.jabatan})`,
          instansi: emp.unitKerja || opd.namaOpd,
        })),
        paragrafPembuka: activity
          ? `Dalam rangka pelaksanaan ${activity.namaKegiatan}, dengan hormat kami mengharap kehadiran Bapak/Ibu/Saudara pada kegiatan yang akan dilaksanakan pada:`
          : 'Dengan hormat, bersama ini kami mengharap kehadiran Bapak/Ibu/Saudara pada rapat koordinasi yang akan diselenggarakan pada:',
        hariTanggal: actDateLabel,
        waktu: actTimeLabel,
        tempat: actPlace,
        agenda: activity?.deskripsiSingkat || 'Pembahasan program kerja dan koordinasi pelaksanaan tugas.',
        pakaianCatatan: 'Pakaian Dinas Harian (PDH) yang berlaku.',
        paragrafPenutup:
          'Mengingat pentingnya acara tersebut, dimohon kehadiran Bapak/Ibu/Saudara tepat pada waktunya. Atas perhatian dan kerja samanya kami ucapkan terima kasih.',
        tembusan: ['Arsip.'],
      };
      payload = p;
      break;
    }

    case 'notulen': {
      const p: NotulenPayload = {
        acara: activity?.namaKegiatan || 'Rapat Evaluasi Kinerja Bulanan',
        hariTanggal: actDateLabel,
        waktu: actTimeLabel,
        tempat: actPlace,
        pimpinanRapat: penanggungJawab ? `${penanggungJawab.nama} (${penanggungJawab.jabatan})` : opd.defaultSigner.jabatan,
        notulis: selectedEmployees[selectedEmployees.length - 1]?.nama || 'Staf Sekretariat',
        jumlahPeserta: `${Math.max(selectedEmployees.length, 5)} Orang`,
        pembukaan:
          'Rapat dibuka tepat pada pukul yang telah dijadwalkan oleh Pimpinan Rapat dengan menyampaikan maksud, tujuan, serta agenda pembahasan.',
        pembahasan: activity
          ? `1. Pemaparan kondisi terkini terkait ${activity.namaKegiatan}.\n2. Identifikasi kendala teknis dan administratif pada unit kerja pelaksana.\n3. Penyusunan langkah percepatan serta pembagian tugas antarbidang.`
          : '1. Evaluasi capaian target kegiatan berjalan.\n2. Pembahasan kendala di lapangan dan koordinasi lintas bidang.',
        keputusanKesimpulan:
          'Seluruh peserta rapat menyepakati rencana aksi percepatan pelaksanaan kegiatan dan jadwal pemantauan berkala pada minggu berikutnya.',
        tindakLanjut: [
          {
            id: createId('tl'),
            pokokMasalah: 'Kelengkapan data dukung administrasi kegiatan',
            tindakLanjut: 'Melakukan kompilasi dan verifikasi dokumen oleh masing-masing bidang',
            pic: penanggungJawab?.nama || 'Sekretaris Dinas',
            batasWaktu: activity?.tanggalSelesai || tanggalSurat,
            status: 'Proses',
          },
        ],
        pimpinanTtd: {
          nama: penanggungJawab?.nama || formatFullNameWithTitle(opd.defaultSigner),
          nip: penanggungJawab?.nip || opd.defaultSigner.nip,
          jabatan: penanggungJawab?.jabatan || opd.defaultSigner.jabatan,
        },
        notulisTtd: {
          nama: selectedEmployees[selectedEmployees.length - 1]?.nama || 'Notulis Rapat',
          nip: selectedEmployees[selectedEmployees.length - 1]?.nip || '199001012015031001',
          jabatan: 'Notulis',
        },
      };
      payload = p;
      break;
    }

    case 'laporan': {
      const p: LaporanPayload = {
        formatMode: 'pengantar_dan_laporan',
        tujuanSurat: `Kepala ${opd.namaOpd}`,
        perihalPengantar: activity
          ? `Laporan Pelaksanaan ${activity.namaKegiatan}`
          : 'Laporan Pelaksanaan Kegiatan Kedinasan',
        paragrafPengantar:
          'Dengan hormat, bersama ini kami sampaikan laporan hasil pelaksanaan kegiatan sebagaimana terlampir sebagai bahan pertanggungjawaban dan evaluasi pimpinan.',
        judulLaporan: activity
          ? `LAPORAN PELAKSANAAN ${activity.namaKegiatan.toUpperCase()}`
          : 'LAPORAN PELAKSANAAN KEGIATAN DINAS',
        dasarPelaksanaan:
          activity?.dasarPelaksanaan ||
          `DPA ${opd.namaOpd} dan penugasan pimpinan unit kerja.`,
        maksudTujuan:
          activity?.deskripsiSingkat ||
          'Melaksanakan kegiatan sesuai rencana kerja guna meningkatkan kualitas pelayanan dan tata kelola pemerintahan.',
        waktuTempat: `Kegiatan dilaksanakan pada ${actDateLabel}, pukul ${actTimeLabel}, bertempat di ${actPlace}.`,
        pelaksanaPeserta:
          selectedEmployees.length > 0
            ? selectedEmployees.map((e, idx) => `${idx + 1}. ${e.nama} (${e.jabatan})`).join('\n')
            : 'Tim Pelaksana Kegiatan.',
        hasilKegiatan:
          'Kegiatan telah berjalan dengan tertib dan lancar. Seluruh agenda pembahasan dan target output utama telah diselesaikan sesuai jadwal yang ditetapkan.',
        kendalaSolusi:
          'Kendala teknis penyesuaian jadwal lintas unit dapat diatasi melalui koordinasi awal dan pembagian peran yang jelas.',
        kesimpulanSaran:
          'Secara umum pelaksanaan kegiatan mencapai target yang direncanakan. Disarankan adanya tindak lanjut pemantauan berkala terhadap hasil kesepakatan.',
        penutup:
          'Demikian laporan pelaksanaan kegiatan ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.',
        dokumentasiFoto: [],
      };
      payload = p;
      break;
    }

    case 'monev': {
      const p: MonevPayload = {
        objekSasaran: activity?.namaKegiatan || 'Penerapan Tata Kelola Administrasi Digital OPD',
        alamatLokasi: actPlace,
        unitSasaran: 'Bidang Pelayanan & Sekretariat Perangkat Daerah',
        tanggalKunjungan: activity?.tanggalMulai || tanggalSurat,
        timEvaluator:
          selectedEmployees.length > 0
            ? selectedEmployees.map((e) => `${e.nama} — ${e.jabatan}`)
            : ['Tim Monitoring dan Evaluasi Internal'],
        modePenilaian: 'status',
        instrumenKategori: [
          {
            id: createId('cat'),
            namaKategori: 'A. Aspek Kepatuhan Administrasi & Dokumen',
            items: [
              {
                id: createId('item'),
                indikator: 'Ketersediaan SK Tim / Surat Tugas resmi pelaksanaan kegiatan',
                status: 'Sesuai',
                skor: 4,
                catatan: 'Dokumen tersedia lengkap dan tertandatangani.',
              },
              {
                id: createId('item'),
                indikator: 'Kesesuaian format tata naskah dinas dengan peraturan yang berlaku',
                status: 'Sesuai',
                skor: 4,
                catatan: 'Kop surat dan penomoran sudah sesuai.',
              },
            ],
          },
          {
            id: createId('cat'),
            namaKategori: 'B. Aspek Pelaksanaan & Sarana Prasarana',
            items: [
              {
                id: createId('item'),
                indikator: 'Kesesuaian realisasi jadwal kegiatan terhadap rencana kerja',
                status: 'Sebagian',
                skor: 3,
                catatan: 'Terdapat penyesuaian jadwal 1 minggu karena agenda daerah.',
              },
              {
                id: createId('item'),
                indikator: 'Kelengkapan dokumentasi hasil dan notulensi tindak lanjut',
                status: 'Belum Sesuai',
                skor: 2,
                catatan: 'Notulensi perlu dilengkapi dengan tanda tangan pimpinan rapat.',
              },
            ],
          },
        ],
        temuanUtama:
          'Pelaksanaan kegiatan utama telah berjalan sesuai rencana, namun kelengkapan arsip tindak lanjut dan bukti pendukung perlu segera disinkronkan.',
        rekomendasiTindakLanjut:
          'Unit sasaran agar melengkapi berkas notulensi bertanda tangan serta mengunggah dokumen pendukung dalam batas waktu 7 (tujuh) hari kerja.',
        fotoBukti: [],
        pihakDimonev: {
          nama: 'Kepala Subbagian Umum & Kepegawaian',
          nip: '198504122010011009',
          jabatan: 'Perwakilan Unit Sasaran',
        },
        ketuaTimMonev: {
          nama: penanggungJawab?.nama || formatFullNameWithTitle(opd.defaultSigner),
          nip: penanggungJawab?.nip || opd.defaultSigner.nip,
          jabatan: 'Ketua Tim Evaluator',
        },
      };
      payload = p;
      break;
    }

    case 'surat_permohonan': {
      const p: SuratPermohonanPayload = {
        formatMode: 'dinas_lengkap',
        judulCustom: 'SURAT PERMOHONAN',
        sifat: 'Penting',
        lampiran: '1 (satu) berkas',
        hal: activity
          ? `Permohonan Dukungan Pelaksanaan ${activity.namaKegiatan}`
          : 'Permohonan Fasilitasi dan Dukungan Pelaksanaan Kegiatan',
        tujuanYth: 'Sekretaris Daerah Kabupaten Nusantara',
        tujuanDi: opd.kotaTandaTangan || 'Tempat',
        labelDasar: 'Dasar Surat / Rujukan',
        nomorDasarSurat: activity?.kodeDasar || '',
        tanggalDasarSurat: activity?.tanggalMulai || tanggalSurat,
        uraianDasar:
          activity?.dasarPelaksanaan ||
          `Program Kerja ${opd.namaOpd} Tahun Anggaran ${tanggalSurat.slice(0, 4)} terkait kebutuhan fasilitasi kegiatan.`,
        labelDataLembaga: 'Identitas Pemohon / Lembaga Terkait',
        dataLembaga: [
          { id: createId('lbg'), label: 'Nama Lembaga / Unit Kerja', nilai: opd.namaOpd },
          {
            id: createId('lbg'),
            label: 'Penanggung Jawab',
            nilai: penanggungJawab ? `${penanggungJawab.nama} (${penanggungJawab.jabatan})` : formatFullNameWithTitle(opd.defaultSigner),
          },
          { id: createId('lbg'), label: 'Alamat / Lokasi', nilai: actPlace },
          {
            id: createId('lbg'),
            label: 'Nama Kegiatan / Keperluan',
            nilai: activity?.namaKegiatan || 'Pelaksanaan Koordinasi dan Layanan Pemerintahan Daerah',
          },
        ],
        labelRincianPermohonan: 'Rincian Permohonan',
        kalimatPembukaBaku:
          'Dengan hormat, berdasarkan rujukan dan ketentuan tersebut di atas, bersama ini kami mengajukan permohonan fasilitasi/persetujuan sebagai berikut:',
        rincianPermohonanList: [
          activity
            ? `Dukungan pelaksanaan kegiatan ${activity.namaKegiatan} pada ${actDateLabel} di ${actPlace}.`
            : 'Persetujuan teknis dan dukungan sarana pelaksanaan kegiatan kedinasan sesuai jadwal yang direncanakan.',
          'Penugasan pejabat/petugas pendamping teknis selama kegiatan berlangsung.',
        ],
        paragrafTambahan:
          'Sebagai bahan pertimbangan, bersama ini turut kami lampirkan dokumen pendukung dan jadwal pelaksanaan kegiatan dimaksud.',
        kalimatPenutupBaku:
          'Demikian surat permohonan ini kami sampaikan. Atas perhatian, dukungan, dan perkenan Bapak/Ibu, kami ucapkan terima kasih.',
        tembusan: ['Arsip.'],
      };
      payload = p;
      break;
    }

    case 'surat_rekomendasi': {
      const p: SuratRekomendasiPayload = {
        judulCustom: 'SURAT REKOMENDASI',
        tampilkanTujuanBlock: false,
        tujuanYth: 'Pimpinan Lembaga / Pihak Pemohon Terkait',
        tujuanDi: opd.kotaTandaTangan || 'Tempat',
        labelDasar: 'Memperhatikan / Dasar Surat',
        nomorDasarSurat: activity?.kodeDasar || '001/LBG/XII/2026',
        tanggalDasarSurat: activity?.tanggalMulai || tanggalSurat,
        dasarList: [
          'Hasil verifikasi administrasi dan peninjauan teknis oleh tim terkait sesuai ketentuan peraturan perundang-undangan yang berlaku.',
        ],
        kalimatPembukaBaku: `Yang bertanda tangan di bawah ini Kepala ${opd.namaOpd}, berdasarkan dasar surat di atas, dengan ini memberikan REKOMENDASI kepada:`,
        labelDataLembaga: 'Data Lembaga / Penerima Rekomendasi',
        dataLembaga: [
          { id: createId('rek-lbg'), label: 'Nama Lembaga / Instansi', nilai: 'Lembaga / Unit Kerja Pemohon' },
          { id: createId('rek-lbg'), label: 'Nama Pimpinan / Penanggung Jawab', nilai: penanggungJawab?.nama || 'Nama Pimpinan Lembaga' },
          { id: createId('rek-lbg'), label: 'Alamat Lembaga', nilai: actPlace },
          {
            id: createId('rek-lbg'),
            label: 'Jenis Kegiatan / Keperluan',
            nilai: activity?.namaKegiatan || 'Pelaksanaan Kegiatan / Pengajuan Izin Operasional',
          },
        ],
        labelRincianRekomendasi: 'Dengan ketentuan / rincian rekomendasi sebagai berikut',
        rincianRekomendasiList: [
          'Lembaga/pemohon yang bersangkutan dinyatakan telah memenuhi persyaratan administratif dan teknis yang ditetapkan.',
          'Pelaksanaan kegiatan agar tetap berpedoman pada ketentuan peraturan perundang-undangan dan menjaga ketertiban umum.',
          'Wajib menyampaikan laporan hasil pelaksanaan kegiatan secara berkala kepada perangkat daerah penerbit rekomendasi.',
        ],
        masaBerlakuKetentuan: 'Surat rekomendasi ini berlaku sejak tanggal ditetapkan sampai dengan selesainya rangkaian kegiatan dimaksud atau selama 6 (enam) bulan, dan dapat ditinjau kembali apabila di kemudian hari terdapat kekeliruan.',
        kalimatPenutupBaku: 'Demikian Surat Rekomendasi ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.',
        tembusan: ['Sekretaris Daerah (sebagai laporan);', 'Arsip.'],
      };
      payload = p;
      break;
    }

    case 'kustom': {
      const p: KustomPayload = {
        presetJenis: 'Nota Dinas',
        judulDokumen: 'NOTA DINAS',
        blocks: {
          showNomor: true,
          showSifat: true,
          showLampiran: true,
          showHal: true,
          showKepada: true,
          showDasar: true,
          showTembusan: true,
          showLampiranTabel: false,
        },
        sifat: 'Biasa',
        lampiran: '-',
        hal: activity
          ? `Tindak Lanjut ${activity.namaKegiatan}`
          : 'Penyampaian Usulan Program Kerja Internal',
        kepadaYth: `Yth. Kepala ${opd.namaOpd}`,
        kepadaDi: opd.kotaTandaTangan || 'Tempat',
        dasar: activity?.dasarPelaksanaan || 'Disposisi Pimpinan dan Rencana Kerja Subbagian.',
        isiParagraf:
          '<p>Dengan hormat, bersama ini kami laporkan perkembangan pelaksanaan tugas serta mohon arahan lebih lanjut terkait penyesuaian jadwal kegiatan di lingkungan unit kerja.</p><p>Demikian kami sampaikan, atas perhatian dan perkenan Bapak/Ibu kami ucapkan terima kasih.</p>',
        lampiranTabelJudul: 'Daftar Rincian Data Pendukung',
        lampiranTabelHeaders: ['No', 'Uraian Item', 'Volume / Satuan', 'Keterangan'],
        lampiranTabelRows: [
          ['1', 'Pengadaan Perlengkapan Rapat Koordinasi', '1 Paket', 'Terlaksana'],
          ['2', 'Dokumentasi & Penggandaan Bahan', '50 Berkas', 'Proses'],
        ],
        tembusan: ['Arsip.'],
      };
      payload = p;
      break;
    }
  }

  const resolvedPayload = template
    ? applyStaticTemplateToPayload(
        docType,
        payload,
        template,
        {
          opd,
          tanggalSurat,
          activity,
          hariTanggalLabel: actDateLabel,
          waktuLabel: actTimeLabel,
          tempatLabel: actPlace,
        },
        { preserveActivityDasar: Boolean(activity) }
      )
    : payload;

  const resolvedLayout: DocumentLayoutConfig = template?.layoutOverrides
    ? {
        ...layout,
        ...template.layoutOverrides,
      }
    : layout;

  const now = new Date().toISOString();
  return {
    id: createId('doc'),
    type: docType,
    status: 'draft',
    templateId: template?.id,
    activityBundleId: activity?.id,
    opdProfileId: opd.id,
    title,
    draftNumberMode: draftDefaults.defaultNumberMode,
    draftDateMode: draftDefaults.defaultDateMode,
    draftSignatureMode: draftDefaults.defaultSignatureMode,
    nomorSurat: '',
    nomorPlaceholderText: draftDefaults.nomorPlaceholder,
    tanggalPlaceholderText: draftDefaults.tanggalPlaceholder,
    sequenceNumber: 1,
    kodeKlasifikasi,
    tanggalSurat,
    ttePlaceholders: {
      jabatanVar: draftDefaults.tteJabatanVar,
      signVar: draftDefaults.tteSignVar,
      namaVar: draftDefaults.tteNamaVar,
      nipVar: draftDefaults.tteNipVar,
    },
    layout: resolvedLayout,
    signature: buildSignerFromOpd(opd),
    payload: resolvedPayload,
    createdAt: now,
    updatedAt: now,
  };
}
