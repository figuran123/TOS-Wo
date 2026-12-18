import React, { useState } from 'react';
import { Calendar, Edit3, FileText, Layers, MapPin, Plus, Trash2, Users } from 'lucide-react';
import {
  ActivityBundle,
  DocumentRecord,
  DocumentType,
  Employee,
} from '../../types/naskah';
import { createId, resolveDraftNomor } from '../../utils/documentFactory';
import { formatTanggalIndonesia, todayIsoDate } from '../../utils/dateId';
import { DOC_TYPE_LABELS } from '../../utils/numbering';

interface ActivitiesViewProps {
  activities: ActivityBundle[];
  employees: Employee[];
  documents: DocumentRecord[];
  onSaveActivities: (next: ActivityBundle[]) => void;
  onGenerateDocument: (activity: ActivityBundle, type: DocumentType) => void;
  onGenerateBatchPackage?: (activity: ActivityBundle, types: DocumentType[]) => void;
  onOpenDocument: (doc: DocumentRecord) => void;
  onNotify?: (message: string) => void;
}

const GENERATE_TYPES: Array<{ type: DocumentType; label: string }> = [
  { type: 'undangan', label: 'Surat Undangan' },
  { type: 'surat_tugas', label: 'Surat Tugas' },
  { type: 'surat_permohonan', label: 'Surat Permohonan' },
  { type: 'surat_rekomendasi', label: 'Surat Rekomendasi' },
  { type: 'daftar_hadir', label: 'Daftar Hadir' },
  { type: 'notulen', label: 'Notulen Rapat' },
  { type: 'laporan', label: 'Surat Laporan' },
  { type: 'monev', label: 'Instrumen Monev' },
];

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({
  activities,
  employees,
  documents,
  onSaveActivities,
  onGenerateDocument,
  onGenerateBatchPackage,
  onOpenDocument,
  onNotify,
}) => {
  const [editing, setEditing] = useState<ActivityBundle | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const startNew = () => {
    const today = todayIsoDate();
    setEditing({
      id: createId('act'),
      namaKegiatan: '',
      kodeDasar: '',
      tanggalMulai: today,
      tanggalSelesai: today,
      waktuMulai: '09:00',
      waktuSelesai: '12:00',
      tempat: '',
      dasarPelaksanaan: '',
      deskripsiSingkat: '',
      pesertaIds: employees.slice(0, 3).map((e) => e.id),
      penanggungJawabId: employees[0]?.id || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.namaKegiatan.trim()) return;
    const exists = activities.some((a) => a.id === editing.id);
    const updatedItem = { ...editing, updatedAt: new Date().toISOString() };
    const next = exists
      ? activities.map((a) => (a.id === editing.id ? updatedItem : a))
      : [updatedItem, ...activities];
    onSaveActivities(next);
    setEditing(null);
    onNotify?.(exists ? 'Bundel kegiatan diperbarui.' : 'Bundel kegiatan baru disimpan.');
  };

  const handleDelete = (id: string) => {
    onSaveActivities(activities.filter((a) => a.id !== id));
    setConfirmDeleteId(null);
    onNotify?.('Bundel kegiatan dihapus.');
  };

  const togglePeserta = (empId: string) => {
    if (!editing) return;
    const has = editing.pesertaIds.includes(empId);
    setEditing({
      ...editing,
      pesertaIds: has
        ? editing.pesertaIds.filter((id) => id !== empId)
        : [...editing.pesertaIds, empId],
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/90 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340]">Bundel Kegiatan Terpusat</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Input data kegiatan satu kali, lalu generate Undangan, Surat Tugas, Daftar Hadir, Notulen, Laporan, dan Monev secara sinkron.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-xl hover:bg-[#65152C] shadow-xs whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Buat Bundel Kegiatan
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-300 rounded-xl p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              {activities.some((a) => a.id === editing.id)
                ? 'Ubah Bundel Kegiatan'
                : 'Bundel Kegiatan Baru'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Kegiatan *
              </label>
              <input
                type="text"
                required
                value={editing.namaKegiatan}
                onChange={(e) => setEditing({ ...editing, namaKegiatan: e.target.value })}
                placeholder="Contoh: Rapat Koordinasi Evaluasi Kinerja Triwulan IV"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nomor / Kode Dasar Surat Rujukan
              </label>
              <input
                type="text"
                value={editing.kodeDasar}
                onChange={(e) => setEditing({ ...editing, kodeDasar: e.target.value })}
                placeholder="Contoh: 000.1.5/120/SETDA/XII/2026"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Penanggung Jawab Kegiatan
              </label>
              <select
                value={editing.penanggungJawabId}
                onChange={(e) =>
                  setEditing({ ...editing, penanggungJawabId: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="">-- Pilih Penanggung Jawab --</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.nama} — {emp.jabatan}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tanggal Mulai
                </label>
                <input
                  type="date"
                  value={editing.tanggalMulai}
                  onChange={(e) => setEditing({ ...editing, tanggalMulai: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Tanggal Selesai
                </label>
                <input
                  type="date"
                  value={editing.tanggalSelesai}
                  onChange={(e) =>
                    setEditing({ ...editing, tanggalSelesai: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Waktu Mulai
                </label>
                <input
                  type="time"
                  value={editing.waktuMulai}
                  onChange={(e) => setEditing({ ...editing, waktuMulai: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Waktu Selesai
                </label>
                <input
                  type="time"
                  value={editing.waktuSelesai}
                  onChange={(e) => setEditing({ ...editing, waktuSelesai: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tempat Pelaksanaan
              </label>
              <input
                type="text"
                value={editing.tempat}
                onChange={(e) => setEditing({ ...editing, tempat: e.target.value })}
                placeholder="Contoh: Aula Lantai II Dinas Kominfo"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Dasar Pelaksanaan (untuk Surat Tugas &amp; Laporan)
              </label>
              <textarea
                rows={2}
                value={editing.dasarPelaksanaan}
                onChange={(e) =>
                  setEditing({ ...editing, dasarPelaksanaan: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Deskripsi / Tujuan Singkat Kegiatan
              </label>
              <textarea
                rows={2}
                value={editing.deskripsiSingkat}
                onChange={(e) =>
                  setEditing({ ...editing, deskripsiSingkat: e.target.value })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Peserta / Pegawai Terlibat ({editing.pesertaIds.length} dipilih)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-3 border border-slate-200 rounded-lg bg-slate-50">
                {employees.map((emp) => (
                  <label
                    key={emp.id}
                    className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={editing.pesertaIds.includes(emp.id)}
                      onChange={() => togglePeserta(emp.id)}
                      className="mt-0.5 rounded border-slate-300 text-[#7F1D3A]"
                    />
                    <span>
                      <strong className="block font-medium text-slate-900">{emp.nama}</strong>
                      <span className="text-slate-500">{emp.jabatan}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn-tactile px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-tactile px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-lg hover:bg-[#65152C]"
            >
              Simpan Bundel Kegiatan
            </button>
          </div>
        </form>
      )}

      {activities.length === 0 && !editing ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-slate-600">
            Belum ada bundel kegiatan yang dibuat.
          </p>
          <button
            type="button"
            onClick={startNew}
            className="btn-tactile px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-xl"
          >
            Buat Bundel Pertama
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((act) => {
            const linkedDocs = documents.filter((d) => d.activityBundleId === act.id);
            const pj = employees.find((e) => e.id === act.penanggungJawabId);

            return (
              <div
                key={act.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatTanggalIndonesia(act.tanggalMulai)} ({act.waktuMulai}–{act.waktuSelesai})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {act.pesertaIds.length} Peserta
                      </span>
                      {pj && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>PJ: {pj.nama}</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{act.namaKegiatan}</h3>
                    {act.tempat && (
                      <div className="text-xs text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{act.tempat}</span>
                      </div>
                    )}
                    {act.dasarPelaksanaan && (
                      <p className="text-xs text-slate-500 max-w-3xl">{act.dasarPelaksanaan}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {confirmDeleteId === act.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-xs font-medium text-red-700">Hapus bundel?</span>
                        <button
                          type="button"
                          onClick={() => handleDelete(act.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditing(act)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(act.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Generate Dokumen Otomatis */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-[#0D2340]">
                      Generate Dokumen Terisi Otomatis dari Bundel Ini:
                    </div>
                    {onGenerateBatchPackage && (
                      <button
                        type="button"
                        onClick={() =>
                          onGenerateBatchPackage(act, [
                            'undangan',
                            'surat_tugas',
                            'daftar_hadir',
                            'notulen',
                          ])
                        }
                        className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg shadow-xs whitespace-nowrap"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        Buat Paket Lengkap (4 Draf Inti)
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {GENERATE_TYPES.map((g) => (
                      <button
                        key={g.type}
                        type="button"
                        onClick={() => onGenerateDocument(act, g.type)}
                        className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0D2340] bg-[#0D2340]/[0.05] hover:bg-[#7F1D3A] hover:text-white rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dokumen Terkait */}
                {linkedDocs.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-semibold text-[#0D2340]">
                      Dokumen Tersimpan dalam Bundel Ini ({linkedDocs.length}):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {linkedDocs.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => onOpenDocument(d)}
                          className="text-left p-2.5 border border-slate-200 rounded-xl hover:border-[#7F1D3A]/45 hover:bg-[#FDF2F5]/40 bg-[#F4F6FA]/70 transition-colors"
                        >
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>{DOC_TYPE_LABELS[d.type]}</span>
                            <span className="capitalize font-medium text-[#7F1D3A]">{d.status}</span>
                          </div>
                          <div className="text-xs font-medium text-slate-900 truncate mt-0.5 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-[#0D2340] shrink-0" />
                            <span className="truncate">{d.title}</span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                            {resolveDraftNomor(d) || 'Penomoran Eksternal'}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
