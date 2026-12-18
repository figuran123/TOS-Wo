import React, { useMemo, useState } from 'react';
import { Copy, Edit3, Eye, FilePlus2, Search, Trash2, X } from 'lucide-react';
import {
  DocumentRecord,
  DocumentStatus,
  DocumentType,
  OpdProfile,
} from '../../types/naskah';
import { DOC_TYPE_LABELS } from '../../utils/numbering';
import { formatTanggalIndonesia } from '../../utils/dateId';
import { resolveDraftNomor } from '../../utils/documentFactory';
import { PaperPreview } from '../preview/PaperPreview';

interface ArchiveViewProps {
  documents: DocumentRecord[];
  opdProfiles: OpdProfile[];
  onEditDocument: (doc: DocumentRecord) => void;
  onDuplicateDocument: (doc: DocumentRecord) => void;
  onChangeStatus: (docId: string, status: DocumentStatus) => void;
  onDeleteDocument: (docId: string) => void;
  onCreateNew?: () => void;
  onNotify?: (message: string) => void;
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({
  documents,
  opdProfiles,
  onEditDocument,
  onDuplicateDocument,
  onChangeStatus,
  onDeleteDocument,
  onCreateNew,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | DocumentType>('all');
  const [opdFilter, setOpdFilter] = useState<'all' | string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DocumentStatus>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...documents]
      .filter((d) => {
        if (typeFilter !== 'all' && d.type !== typeFilter) return false;
        if (opdFilter !== 'all' && d.opdProfileId !== opdFilter) return false;
        if (statusFilter !== 'all' && d.status !== statusFilter) return false;
        if (dateFrom && d.tanggalSurat < dateFrom) return false;
        if (dateTo && d.tanggalSurat > dateTo) return false;
        if (q) {
          const hay = `${d.title} ${resolveDraftNomor(d)} ${d.kodeKlasifikasi} ${DOC_TYPE_LABELS[d.type]}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [documents, search, typeFilter, opdFilter, statusFilter, dateFrom, dateTo]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340] tracking-tight">Arsip Draf Naskah Dinas</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Kelola, pratinjau, duplikasi, dan ekspor seluruh draf surat sebelum diproses penomoran serta tanda tangan di aplikasi eksternal.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-slate-500 tabular-nums">
            Menampilkan {filteredDocs.length} dari {documents.length} draf
          </span>
          {onCreateNew && (
            <button
              type="button"
              onClick={onCreateNew}
              className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-xl shadow-xs whitespace-nowrap"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              Buat Draf Baru
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul draf atau kode klasifikasi..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:border-[#7F1D3A] focus:outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | DocumentType)}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="all">Semua Jenis Dokumen</option>
            {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((t) => (
              <option key={t} value={t}>
                {DOC_TYPE_LABELS[t]}
              </option>
            ))}
          </select>

          <select
            value={opdFilter}
            onChange={(e) => setOpdFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="all">Semua Profil OPD</option>
            {opdProfiles.map((opd) => (
              <option key={opd.id} value={opd.id}>
                {opd.namaOpd}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-[#F4F6FA] border border-slate-200/80 rounded-lg">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'draft', label: 'Draf' },
                { id: 'final', label: 'Siap' },
                { id: 'arsip', label: 'Arsip' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`flex-1 py-1 text-xs font-medium rounded-md transition-colors ${
                  statusFilter === s.id
                    ? 'bg-[#0D2340] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0D2340]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span>Rentang Tanggal Pembuatan:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-2.5 py-1 border border-slate-300 rounded-md"
          />
          <span>s.d.</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-2.5 py-1 border border-slate-300 rounded-md"
          />
          {(search ||
            typeFilter !== 'all' ||
            opdFilter !== 'all' ||
            statusFilter !== 'all' ||
            dateFrom ||
            dateTo) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('all');
                setOpdFilter('all');
                setStatusFilter('all');
                setDateFrom('');
                setDateTo('');
              }}
              className="text-xs font-medium text-[#7F1D3A] hover:underline ml-auto"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4F6FA] border-b border-slate-200 text-xs font-semibold text-[#0D2340]">
                <th className="px-4 py-3">Placeholder Nomor / Tanggal</th>
                <th className="px-4 py-3">Judul Draf</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Status Draf</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 space-y-3">
                    <div>Tidak ada draf dokumen yang sesuai dengan filter pencarian.</div>
                    {onCreateNew && (
                      <button
                        type="button"
                        onClick={onCreateNew}
                        className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg"
                      >
                        <FilePlus2 className="w-3.5 h-3.5" /> Buat Draf Surat Baru
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredDocs.map((d) => {
                  const rowOpd = opdProfiles.find((o) => o.id === d.opdProfileId);
                  const isConfirming = confirmDeleteId === d.id;
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3 align-top whitespace-nowrap">
                        <div className="font-mono font-medium text-slate-900 tabular-nums">
                          {resolveDraftNomor(d) || 'Kosong (Eksternal)'}
                        </div>
                        <div className="text-slate-500 mt-0.5 tabular-nums">
                          {formatTanggalIndonesia(d.tanggalSurat)}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top max-w-md">
                        <div className="font-medium text-slate-900">{d.title}</div>
                        <div className="text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono">Klasifikasi: {d.kodeKlasifikasi || '-'}</span>
                          {rowOpd && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate max-w-[220px]">{rowOpd.namaOpd}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 align-top whitespace-nowrap text-slate-700">
                        {DOC_TYPE_LABELS[d.type]}
                      </td>
                      <td className="px-4 py-3 align-top whitespace-nowrap">
                        <select
                          value={d.status}
                          onChange={(e) =>
                            onChangeStatus(d.id, e.target.value as DocumentStatus)
                          }
                          className="px-2 py-1 text-xs border border-slate-300 rounded-md bg-white font-medium text-slate-800"
                        >
                          <option value="draft">Draf Penyusunan</option>
                          <option value="final">Siap Ajukan</option>
                          <option value="arsip">Arsip Draf</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-[11px] font-medium text-red-700">Hapus?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteDocument(d.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 text-[11px] font-semibold text-white bg-red-600 rounded hover:bg-red-700"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-[11px] text-slate-600 bg-slate-100 rounded hover:bg-slate-200"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(d)}
                              className="btn-tactile p-1.5 text-slate-600 hover:text-[#0D2340] rounded-lg hover:bg-[#0D2340]/[0.06]"
                              title="Pratinjau & Ekspor"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditDocument(d)}
                              className="btn-tactile p-1.5 text-slate-600 hover:text-[#0D2340] rounded-lg hover:bg-[#0D2340]/[0.06]"
                              title="Sunting Draf"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateDocument(d)}
                              className="btn-tactile p-1.5 text-slate-600 hover:text-[#7F1D3A] rounded-lg hover:bg-[#FDF2F5]"
                              title="Duplikasi Draf"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(d.id)}
                              className="btn-tactile p-1.5 text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50"
                              title="Hapus Draf"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Pratinjau Cepat */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-[#071324]/60 backdrop-blur-xs flex flex-col p-3 sm:p-6">
          <div className="animate-modal-in flex-1 flex flex-col overflow-hidden rounded-2xl shadow-2xl border border-[#0D2340]/15 print-only-container">
            <div className="no-print flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 shrink-0">
              <div className="text-sm font-semibold text-[#0D2340] truncate">
                Pratinjau: {previewDoc.title}
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="btn-tactile p-1.5 text-slate-500 hover:text-[#7F1D3A] rounded-lg hover:bg-[#FDF2F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden bg-[#EEF2F7] print-only-container">
              <PaperPreview
                doc={previewDoc}
                opd={
                  opdProfiles.find((o) => o.id === previewDoc.opdProfileId) ||
                  opdProfiles[0]
                }
                onNotify={onNotify}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
