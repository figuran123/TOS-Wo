import React from 'react';
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ClipboardCheck,
  FileCheck2,
  FilePlus2,
  FileText,
  FolderKanban,
  Mail,
  NotebookPen,
  ScrollText,
  UserCheck,
} from 'lucide-react';
import {
  ActivityBundle,
  DocumentRecord,
  DocumentType,
  Employee,
  OpdProfile,
} from '../../types/naskah';
import { DOC_TYPE_LABELS } from '../../utils/numbering';
import { formatTanggalIndonesia } from '../../utils/dateId';
import { resolveDraftNomor } from '../../utils/documentFactory';

interface DashboardViewProps {
  opd: OpdProfile;
  documents: DocumentRecord[];
  activities: ActivityBundle[];
  employees: Employee[];
  onCreateStandalone: (type: DocumentType) => void;
  onGenerateFromActivity: (activity: ActivityBundle, type: DocumentType) => void;
  onOpenDocument: (doc: DocumentRecord) => void;
  onNavigate: (view: 'activities' | 'archive' | 'employees' | 'opd') => void;
}

const DOC_CARDS: Array<{
  type: DocumentType;
  label: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    type: 'undangan',
    label: 'Draf Surat Undangan',
    desc: 'Undangan rapat/kegiatan beserta lampiran daftar penerima',
    icon: Mail,
  },
  {
    type: 'surat_tugas',
    label: 'Draf Surat Tugas',
    desc: 'Penugasan multi-pegawai lengkap dengan dasar & tujuan',
    icon: UserCheck,
  },
  {
    type: 'daftar_hadir',
    label: 'Daftar Hadir',
    desc: 'Tabel absensi zig-zag otomatis atau baris kosong tulis tangan',
    icon: ClipboardCheck,
  },
  {
    type: 'notulen',
    label: 'Notulen Rapat',
    desc: 'Risalah pembahasan, kesimpulan, dan tabel tindak lanjut',
    icon: NotebookPen,
  },
  {
    type: 'laporan',
    label: 'Draf Surat Laporan',
    desc: 'Pengantar dan laporan naratif lengkap dengan foto dokumentasi',
    icon: ScrollText,
  },
  {
    type: 'monev',
    label: 'Instrumen Monev',
    desc: 'Evaluasi indikator lapangan dengan kalkulasi persentase otomatis',
    icon: FolderKanban,
  },
  {
    type: 'surat_permohonan',
    label: 'Draf Surat Permohonan',
    desc: 'Permohonan resmi dengan format baku & data lembaga pemohon',
    icon: FileCheck2,
  },
  {
    type: 'surat_rekomendasi',
    label: 'Draf Surat Rekomendasi',
    desc: 'Format baku rekomendasi OPD (data lembaga, dasar & rincian)',
    icon: BadgeCheck,
  },
  {
    type: 'kustom',
    label: 'Draf Surat Lain / Kustom',
    desc: 'Nota Dinas, Surat Edaran, Berita Acara, dan Keterangan',
    icon: FilePlus2,
  },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  opd,
  documents,
  activities,
  employees,
  onCreateStandalone,
  onGenerateFromActivity,
  onOpenDocument,
  onNavigate,
}) => {
  const readyCount = documents.filter((d) => d.status === 'final').length;
  const draftCount = documents.filter((d) => d.status === 'draft').length;
  const recentDocs = [...documents]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  const typeCounts = (Object.keys(DOC_TYPE_LABELS) as DocumentType[])
    .map((type) => ({
      type,
      label: DOC_TYPE_LABELS[type],
      count: documents.filter((d) => d.type === type).length,
    }))
    .filter((item) => item.count > 0);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-7">
      {/* Executive Header Banner (Biru Dongker + Burgundy) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071324] via-[#0D2340] to-[#56142A] text-white p-6 sm:p-8 shadow-[0_22px_45px_-20px_rgba(7,19,36,0.62)] border border-white/10">
        {/* Architectural grid & ambient light accents */}
        <div
          aria-hidden="true"
          className="hero-grid-pattern pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="animate-ambient-slow pointer-events-none absolute -right-16 -top-16 w-80 h-80 rounded-full bg-[#982447]/28 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-ambient-slow pointer-events-none absolute -left-16 -bottom-24 w-72 h-72 rounded-full bg-[#1D487D]/32 blur-3xl"
          style={{ animationDelay: '-5s' }}
        />
        <div
          aria-hidden="true"
          className="animate-orbit-slow pointer-events-none hidden lg:block absolute right-12 top-8 w-36 h-36 rounded-2xl border border-white/[0.08] rotate-12"
        />
        <div
          aria-hidden="true"
          className="animate-orbit-slow pointer-events-none hidden lg:block absolute right-24 top-16 w-20 h-20 rounded-xl border border-rose-300/15 -rotate-6"
          style={{ animationDelay: '-6s' }}
        />

        <div className="relative space-y-5">
          {/* Brand Title & Application Description */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-3xl">
              <div
                style={{ '--reveal-i': 0 } as React.CSSProperties}
                className="animate-reveal-right w-11 h-11 rounded-xl bg-gradient-to-br from-[#7F1D3A] to-[#B02B53] border border-white/20 shadow-lg shadow-[#071324]/50 flex items-center justify-center shrink-0 mt-0.5"
              >
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div className="space-y-1.5">
                <div
                  style={{ '--reveal-i': 0 } as React.CSSProperties}
                  className="animate-reveal-right flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5"
                >
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                    TOS-Wo
                  </span>
                  <span className="text-sm sm:text-base font-medium text-rose-200/95">
                    — Template Otomatis Surat Wokey
                  </span>
                </div>
                <p
                  style={{ '--reveal-i': 1 } as React.CSSProperties}
                  className="animate-reveal-right text-xs sm:text-sm text-slate-200/90 leading-relaxed"
                >
                  Platform penyusunan naskah dinas resmi perangkat daerah secara terstruktur.
                  Sesuaikan kalimat statis dan draf per jenis surat, kustomisasi kop serta tipografi
                  secara presisi, rapikan tata bahasa dengan AI, dan cetak dokumen siap penomoran
                  serta TTE eksternal.
                </p>
              </div>
            </div>
          </div>

          {/* Animated Shimmer Divider */}
          <div className="h-[1px] w-full hero-divider-shimmer" />

          {/* Active OPD Context + Primary Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div
              style={{ '--reveal-i': 2 } as React.CSSProperties}
              className="animate-reveal-right space-y-0.5 min-w-0"
            >
              <div className="text-[11px] font-medium text-rose-200/90 tracking-wide uppercase">
                {opd.namaPemda} · Zona Waktu {opd.zonaWaktu}
              </div>
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                {opd.namaOpd}
              </h1>
            </div>

            <div
              style={{ '--reveal-i': 3 } as React.CSSProperties}
              className="animate-reveal-right flex flex-wrap items-center gap-2.5 shrink-0"
            >
              <button
                type="button"
                onClick={() => onNavigate('activities')}
                className="btn-tactile px-4 py-2 text-xs font-medium text-white bg-white/10 border border-white/20 rounded-xl hover:bg-white/18 backdrop-blur-xs whitespace-nowrap shrink-0"
              >
                Kelola Bundel Kegiatan
              </button>
              <button
                type="button"
                onClick={() => onCreateStandalone('undangan')}
                className="btn-tactile btn-sheen px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-xl hover:bg-[#982447] border border-white/15 shadow-md whitespace-nowrap shrink-0"
              >
                + Buat Draf Surat Baru
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Key Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          style={{ '--stagger-i': 0 } as React.CSSProperties}
          className="animate-stagger bg-white border border-slate-200/90 rounded-2xl p-4 card-interactive"
        >
          <div className="text-xs font-medium text-slate-500">Total Draf Tersimpan</div>
          <div className="text-2xl font-bold text-[#0D2340] mt-1 tabular-nums">
            {documents.length}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {readyCount} Siap Ajukan · {draftCount} Draf
          </div>
        </div>

        <div
          style={{ '--stagger-i': 1 } as React.CSSProperties}
          className="animate-stagger bg-white border border-slate-200/90 rounded-2xl p-4 card-interactive"
        >
          <div className="text-xs font-medium text-slate-500">Bundel Kegiatan Aktif</div>
          <div className="text-2xl font-bold text-[#0D2340] mt-1 tabular-nums">
            {activities.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('activities')}
            className="text-xs text-[#7F1D3A] hover:text-[#65152C] hover:underline mt-1 font-semibold"
          >
            Lihat bundel kegiatan →
          </button>
        </div>

        <div
          style={{ '--stagger-i': 2 } as React.CSSProperties}
          className="animate-stagger bg-white border border-slate-200/90 rounded-2xl p-4 card-interactive"
        >
          <div className="text-xs font-medium text-slate-500">Pegawai Terdaftar</div>
          <div className="text-2xl font-bold text-[#0D2340] mt-1 tabular-nums">
            {employees.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('employees')}
            className="text-xs text-[#7F1D3A] hover:text-[#65152C] hover:underline mt-1 font-semibold"
          >
            Kelola master pegawai →
          </button>
        </div>

        <div
          style={{ '--stagger-i': 3 } as React.CSSProperties}
          className="animate-stagger bg-white border border-slate-200/90 rounded-2xl p-4 card-interactive"
        >
          <div className="text-xs font-medium text-slate-500">Kop Surat &amp; Format OPD</div>
          <div className="text-sm font-semibold text-[#0D2340] mt-1.5 truncate">
            {opd.namaOpd}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('opd')}
            className="text-xs text-[#7F1D3A] hover:text-[#65152C] hover:underline mt-1.5 font-semibold"
          >
            Sesuaikan kop &amp; format →
          </button>
        </div>
      </div>

      {/* Quick Create 9 Document Types */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0D2340]">
            Buat Draf Mandiri (9 Jenis Naskah)
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {DOC_CARDS.map((card, idx) => {
            const Icon = card.icon;
            return (
              <button
                key={card.type}
                type="button"
                onClick={() => onCreateStandalone(card.type)}
                style={{ '--stagger-i': Math.min(idx + 2, 10) } as React.CSSProperties}
                className="animate-stagger card-interactive card-spotlight btn-tactile text-left bg-white border border-slate-200/90 rounded-2xl p-4 hover:border-[#7F1D3A]/45 group flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-[#0D2340]/[0.06] text-[#0D2340] group-hover:bg-gradient-to-br group-hover:from-[#7F1D3A] group-hover:to-[#982447] group-hover:text-white group-hover:scale-105 transition-all duration-150">
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#7F1D3A] group-hover:translate-x-0.5 transition-all duration-150" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 group-hover:text-[#0D2340] transition-colors">
                    {card.label}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Split Lower Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section
          style={{ '--stagger-i': 6 } as React.CSSProperties}
          className="animate-stagger lg:col-span-2 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0D2340]">Bundel Kegiatan Terpusat</h2>
            <button
              type="button"
              onClick={() => onNavigate('activities')}
              className="text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              Semua Kegiatan
            </button>
          </div>

          {activities.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Belum ada bundel kegiatan. Buat bundel agar data kegiatan otomatis mengisi semua draf surat.
            </p>
          ) : (
            <div className="space-y-4">
              {activities.slice(0, 2).map((act) => (
                <div
                  key={act.id}
                  className="pb-4 border-b border-slate-100 last:border-0 last:pb-0 space-y-2.5"
                >
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 tabular-nums">
                    <CalendarDays className="w-3.5 h-3.5 text-[#7F1D3A]" />
                    <span>{formatTanggalIndonesia(act.tanggalMulai)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{act.pesertaIds.length} Peserta</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 leading-snug">
                    {act.namaKegiatan}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(
                      [
                        { t: 'undangan', l: '+ Undangan' },
                        { t: 'surat_tugas', l: '+ Surat Tugas' },
                        { t: 'surat_permohonan', l: '+ Permohonan' },
                        { t: 'surat_rekomendasi', l: '+ Rekomendasi' },
                        { t: 'daftar_hadir', l: '+ Daftar Hadir' },
                        { t: 'notulen', l: '+ Notulen' },
                        { t: 'laporan', l: '+ Laporan' },
                        { t: 'monev', l: '+ Monev' },
                      ] as const
                    ).map((btn) => (
                      <button
                        key={btn.t}
                        type="button"
                        onClick={() => onGenerateFromActivity(act, btn.t)}
                        className="btn-tactile px-2.5 py-1 text-[11px] font-medium text-[#0D2340] bg-[#0D2340]/[0.05] hover:bg-[#7F1D3A] hover:text-white rounded-md transition-colors whitespace-nowrap"
                      >
                        {btn.l}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {typeCounts.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-[#0D2340]">
                Ringkasan Jenis Draf Tersimpan
              </div>
              <div className="space-y-2">
                {typeCounts.map((item, idx) => {
                  const pct = Math.round((item.count / Math.max(documents.length, 1)) * 100);
                  return (
                    <div key={item.type} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                        <span>{item.label}</span>
                        <span className="font-mono font-semibold text-[#0D2340]">{item.count}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="animate-bar-grow h-full bg-gradient-to-r from-[#0D2340] to-[#7F1D3A] rounded-full"
                          style={{
                            width: `${pct}%`,
                            '--stagger-i': idx,
                          } as React.CSSProperties}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section
          style={{ '--stagger-i': 7 } as React.CSSProperties}
          className="animate-stagger lg:col-span-3 bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0D2340]">Draf Terbaru</h2>
            <button
              type="button"
              onClick={() => onNavigate('archive')}
              className="text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              Buka Arsip Draf
            </button>
          </div>

          {recentDocs.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">Belum ada draf tersimpan.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentDocs.map((d) => {
                const statusLabel =
                  d.status === 'final' ? 'Siap Ajukan' : d.status === 'arsip' ? 'Arsip' : 'Draf';
                return (
                  <div
                    key={d.id}
                    className="py-3 flex items-center justify-between gap-4 hover:bg-[#F4F6FA]/90 hover:translate-x-0.5 -mx-2 px-2 rounded-xl transition-all duration-150"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{DOC_TYPE_LABELS[d.type]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {resolveDraftNomor(d) || 'Penomoran Eksternal'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#7F1D3A]">{statusLabel}</span>
                      </div>
                      <div className="text-sm font-medium text-slate-900 truncate mt-0.5">
                        {d.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-slate-500 hidden sm:inline tabular-nums">
                        {formatTanggalIndonesia(d.tanggalSurat)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenDocument(d)}
                        className="btn-tactile inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#0D2340] bg-[#0D2340]/[0.06] hover:bg-[#0D2340] hover:text-white rounded-lg whitespace-nowrap transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Buka
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
