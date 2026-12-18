import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Loader2, RefreshCw, X } from 'lucide-react';
import { DocumentRecord, PolishMode } from '../../types/naskah';
import { PolishDocumentField, polishWholeDocumentWithAI } from '../../services/aiService';
import { DOC_TYPE_LABELS } from '../../utils/numbering';

interface AiWholeDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  doc: DocumentRecord;
  onApplyFields: (updates: Record<string, string>) => void;
}

export function extractPolishFields(doc: DocumentRecord): PolishDocumentField[] {
  const p = doc.payload as unknown as Record<string, unknown>;
  switch (doc.type) {
    case 'surat_tugas':
      return [
        { key: 'uraianTugas', label: 'Uraian Tugas', value: String(p.uraianTugas || '') },
        { key: 'tujuanTugas', label: 'Tujuan Tugas', value: String(p.tujuanTugas || '') },
        { key: 'keteranganAnggaran', label: 'Keterangan Anggaran', value: String(p.keteranganAnggaran || '') },
      ];
    case 'daftar_hadir':
      return [{ key: 'acara', label: 'Nama Acara / Kegiatan', value: String(p.acara || '') }];
    case 'undangan':
      return [
        { key: 'hal', label: 'Perihal / Hal', value: String(p.hal || '') },
        { key: 'paragrafPembuka', label: 'Paragraf Pembuka', value: String(p.paragrafPembuka || '') },
        { key: 'agenda', label: 'Agenda Acara', value: String(p.agenda || '') },
        { key: 'paragrafPenutup', label: 'Paragraf Penutup', value: String(p.paragrafPenutup || '') },
      ];
    case 'notulen':
      return [
        { key: 'pembukaan', label: 'Pembukaan', value: String(p.pembukaan || '') },
        { key: 'pembahasan', label: 'Poin Pembahasan', value: String(p.pembahasan || '') },
        { key: 'keputusanKesimpulan', label: 'Keputusan & Kesimpulan', value: String(p.keputusanKesimpulan || '') },
      ];
    case 'laporan':
      return [
        { key: 'paragrafPengantar', label: 'Paragraf Pengantar', value: String(p.paragrafPengantar || '') },
        { key: 'dasarPelaksanaan', label: 'Dasar Pelaksanaan', value: String(p.dasarPelaksanaan || '') },
        { key: 'maksudTujuan', label: 'Maksud & Tujuan', value: String(p.maksudTujuan || '') },
        { key: 'hasilKegiatan', label: 'Hasil Kegiatan', value: String(p.hasilKegiatan || '') },
        { key: 'kendalaSolusi', label: 'Kendala & Solusi', value: String(p.kendalaSolusi || '') },
        { key: 'kesimpulanSaran', label: 'Kesimpulan & Saran', value: String(p.kesimpulanSaran || '') },
        { key: 'penutup', label: 'Penutup', value: String(p.penutup || '') },
      ];
    case 'monev':
      return [
        { key: 'temuanUtama', label: 'Ringkasan Temuan Utama', value: String(p.temuanUtama || '') },
        { key: 'rekomendasiTindakLanjut', label: 'Rekomendasi Tindak Lanjut', value: String(p.rekomendasiTindakLanjut || '') },
      ];
    case 'surat_permohonan':
      return [
        { key: 'hal', label: 'Perihal / Hal', value: String(p.hal || '') },
        { key: 'uraianDasar', label: 'Uraian Dasar / Pertimbangan', value: String(p.uraianDasar || '') },
        { key: 'kalimatPembukaBaku', label: 'Kalimat Pembuka Baku', value: String(p.kalimatPembukaBaku || '') },
        { key: 'paragrafTambahan', label: 'Paragraf Tambahan', value: String(p.paragrafTambahan || '') },
        { key: 'kalimatPenutupBaku', label: 'Kalimat Penutup Baku', value: String(p.kalimatPenutupBaku || '') },
      ];
    case 'surat_rekomendasi':
      return [
        { key: 'kalimatPembukaBaku', label: 'Kalimat Pembuka Baku', value: String(p.kalimatPembukaBaku || '') },
        { key: 'masaBerlakuKetentuan', label: 'Masa Berlaku & Ketentuan', value: String(p.masaBerlakuKetentuan || '') },
        { key: 'kalimatPenutupBaku', label: 'Kalimat Penutup Baku', value: String(p.kalimatPenutupBaku || '') },
      ];
    case 'kustom':
      return [
        { key: 'hal', label: 'Hal', value: String(p.hal || '') },
        { key: 'dasar', label: 'Dasar', value: String(p.dasar || '') },
        { key: 'isiParagraf', label: 'Isi Dokumen', value: String(p.isiParagraf || '') },
      ];
  }
}

export const AiWholeDocumentModal: React.FC<AiWholeDocumentModalProps> = ({
  isOpen,
  onClose,
  doc,
  onApplyFields,
}) => {
  const [selectedMode, setSelectedMode] = useState<PolishMode | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [results, setResults] = useState<Array<{ key: string; label: string; original: string; polished: string; checked: boolean }>>([]);

  const fields = extractPolishFields(doc);

  const runBatchPolish = async (modeToRun: PolishMode) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const nonEmpty = fields.filter((f) => f.value.trim().length > 0);
      const res = await polishWholeDocumentWithAI({
        fields: nonEmpty,
        mode: modeToRun,
        docType: DOC_TYPE_LABELS[doc.type],
      });
      const mapped = nonEmpty.map((f) => {
        const match = res.find((r) => r.key === f.key);
        return {
          key: f.key,
          label: f.label,
          original: f.value,
          polished: match?.polished || f.value,
          checked: Boolean(match?.polished),
        };
      });
      setResults(mapped);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses dokumen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedMode(null);
      setResults([]);
      setErrorMsg('');
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleApplySelected = () => {
    const updates: Record<string, string> = {};
    for (const r of results) {
      if (r.checked && r.polished.trim()) {
        updates[r.key] = r.polished;
      }
    }
    onApplyFields(updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071324]/60 backdrop-blur-xs p-4 no-print">
      <div className="animate-modal-in bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-gradient-to-r from-[#071324] to-[#0D2340] text-white">
          <div>
            <h3 className="text-base font-semibold text-white">
              Rapikan Seluruh Isi Dokumen ({DOC_TYPE_LABELS[doc.type]})
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Pilih salah satu mode pemrosesan untuk memeriksa konsistensi bahasa kedinasan di seluruh bagian dokumen.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'baku', label: 'Baku Tata Naskah Dinas' },
                  { id: 'ringkas', label: 'Ringkas & Padat' },
                  { id: 'kembangkan', label: 'Kembangkan Poin' },
                  { id: 'koreksi', label: 'Koreksi Ejaan & Tanda Baca' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setSelectedMode(m.id);
                    void runBatchPolish(m.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedMode === m.id
                      ? 'bg-[#7F1D3A] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0D2340] hover:bg-white/70'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={loading || !selectedMode}
              onClick={() => {
                if (selectedMode) void runBatchPolish(selectedMode);
              }}
              className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#0D2340] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Proses Ulang Semua
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-slate-500 gap-2 text-sm">
              <Loader2 className="w-6 h-6 animate-spin text-[#7F1D3A]" />
              <span>Sedang memeriksa dan merapikan seluruh bagian dokumen...</span>
            </div>
          ) : !selectedMode && results.length === 0 ? (
            <div className="py-14 px-6 border border-dashed border-slate-300 rounded-xl bg-slate-50/70 text-center space-y-2">
              <div className="text-sm font-semibold text-[#0D2340]">
                Pilih Mode Perapihan AI Terlebih Dahulu
              </div>
              <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                Klik salah satu tombol mode di atas (<strong>Baku Tata Naskah Dinas</strong>, <strong>Ringkas &amp; Padat</strong>, <strong>Kembangkan Poin</strong>, atau <strong>Koreksi Ejaan &amp; Tanda Baca</strong>) untuk mulai memproses seluruh bagian teks dokumen.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((item, idx) => (
                <div key={item.key} className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-2 bg-[#F4F6FA] border-b border-slate-200 flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0D2340] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => {
                          const next = [...results];
                          next[idx].checked = e.target.checked;
                          setResults(next);
                        }}
                        className="rounded border-slate-300 text-[#7F1D3A]"
                      />
                      {item.label}
                    </label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                    <div className="p-3.5 text-xs text-slate-600 whitespace-pre-wrap bg-slate-50/40">
                      <div className="font-semibold text-slate-500 mb-1">Asli</div>
                      {item.original}
                    </div>
                    <div className="p-3.5 text-xs text-slate-900 bg-white">
                      <div className="font-semibold text-[#7F1D3A] mb-1">Saran AI</div>
                      <textarea
                        value={item.polished}
                        onChange={(e) => {
                          const next = [...results];
                          next[idx].polished = e.target.value;
                          setResults(next);
                        }}
                        rows={4}
                        className="no-global-ring w-full text-xs text-slate-900 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-[#F4F6FA]">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading || results.filter((r) => r.checked).length === 0}
            onClick={handleApplySelected}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-lg hover:bg-[#65152C] disabled:opacity-50"
          >
            <Check className="w-3.5 h-3.5" />
            Terapkan Bagian Terpilih
          </button>
        </div>
      </div>
    </div>
  );
};
