import React, { useEffect, useState } from 'react';
import { Check, Copy, RefreshCw, X, AlertCircle, Loader2, Wand2 } from 'lucide-react';
import { PolishMode } from '../../types/naskah';
import { polishTextWithAI } from '../../services/aiService';

interface AiPolishModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalText: string;
  docType: string;
  fieldName: string;
  onApply: (newText: string) => void;
}

const MODE_OPTIONS: Array<{ value: PolishMode; label: string; desc: string }> = [
  {
    value: 'baku',
    label: 'Baku Tata Naskah Dinas',
    desc: 'Bahasa formal birokrasi sesuai EYD V, sopan, efektif, dan lugas.',
  },
  {
    value: 'ringkas',
    label: 'Ringkas & Padat',
    desc: 'Memangkas kalimat bertele-tele, cocok untuk notulen atau kesimpulan.',
  },
  {
    value: 'kembangkan',
    label: 'Kembangkan Poin',
    desc: 'Mengubah poin catatan singkat menjadi paragraf naskah resmi yang utuh.',
  },
  {
    value: 'koreksi',
    label: 'Koreksi Ejaan & Tanda Baca',
    desc: 'Memperbaiki typo, huruf kapital, dan tanda baca tanpa mengubah makna.',
  },
];

export const AiPolishModal: React.FC<AiPolishModalProps> = ({
  isOpen,
  onClose,
  originalText,
  docType,
  fieldName,
  onApply,
}) => {
  const [selectedMode, setSelectedMode] = useState<PolishMode | null>(null);
  const [customInstruction, setCustomInstruction] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const runPolish = async (modeToRun: PolishMode) => {
    if (!originalText.trim()) {
      setErrorMsg('Teks asli masih kosong. Silakan isi kalimat terlebih dahulu sebelum menggunakan AI.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await polishTextWithAI({
        text: originalText,
        mode: modeToRun,
        docType,
        fieldName,
        customInstruction,
      });
      setSuggestion(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses AI.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedMode(null);
      setSuggestion('');
      setErrorMsg('');
      setLoading(false);
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!suggestion) return;
    try {
      await navigator.clipboard.writeText(suggestion);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071324]/60 backdrop-blur-xs p-4 no-print">
      <div className="animate-modal-in bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-gradient-to-r from-[#071324] to-[#0D2340] text-white">
          <div>
            <h3 className="text-base font-semibold text-white">
              AI Perapih Kalimat Dinas
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {docType} · Bagian: {fieldName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0D2340]">
                Pilih Mode Pemrosesan AI (proses dimulai setelah Anda memilih):
              </span>
              {!selectedMode && !loading && (
                <span className="text-[11px] font-medium text-[#7F1D3A]">
                  Belum ada mode dipilih
                </span>
              )}
            </div>

            {/* Mode selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {MODE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelectedMode(opt.value);
                    void runPolish(opt.value);
                  }}
                  disabled={loading}
                  className={`btn-tactile text-left p-3 rounded-xl border transition-all ${
                    selectedMode === opt.value
                      ? 'border-[#7F1D3A] bg-[#FDF2F5]/85 text-[#0D2340] ring-1 ring-[#7F1D3A]/20'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#0D2340]/40 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 mt-1 leading-snug">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Optional instruction */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="Instruksi opsional sebelum/saat memproses (misal: Tambahkan kalimat penekanan disiplin waktu)"
              className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7F1D3A]/15 focus:border-[#7F1D3A]"
            />
            <button
              type="button"
              onClick={() => {
                if (selectedMode) void runPolish(selectedMode);
              }}
              disabled={loading || !selectedMode}
              className="btn-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D2340] rounded-lg hover:bg-[#163661] disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap shrink-0"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
              Proses Ulang
            </button>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Side-by-side comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col border border-slate-200 rounded-lg bg-slate-50/70">
              <div className="px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-700">
                Teks Asli
              </div>
              <div className="p-3.5 text-sm text-slate-700 whitespace-pre-wrap min-h-[160px] max-h-[300px] overflow-y-auto leading-relaxed">
                {originalText || <span className="text-slate-400 italic">Kosong</span>}
              </div>
            </div>

            <div className="flex flex-col border border-slate-200 rounded-lg bg-white">
              <div className="px-3.5 py-2 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#7F1D3A]">Saran AI</span>
                {suggestion && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-slate-900"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Tersalin' : 'Salin'}
                  </button>
                )}
              </div>
              <div className="p-3.5 min-h-[160px] max-h-[300px] overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center h-36 text-sm text-slate-500 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#7F1D3A]" />
                    Sedang menyusun kalimat dinas...
                  </div>
                ) : !selectedMode && !suggestion ? (
                  <div className="flex flex-col items-center justify-center h-36 text-center px-4 gap-2 text-slate-500">
                    <Wand2 className="w-5 h-5 text-[#7F1D3A]/70" />
                    <p className="text-xs leading-relaxed max-w-xs">
                      Silakan pilih salah satu mode di atas (<strong>Baku Tata Naskah Dinas</strong>, <strong>Ringkas &amp; Padat</strong>, <strong>Kembangkan Poin</strong>, atau <strong>Koreksi Ejaan &amp; Tanda Baca</strong>) untuk memulai proses AI.
                    </p>
                  </div>
                ) : (
                  <textarea
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    rows={7}
                    className="no-global-ring w-full h-full text-sm text-slate-900 leading-relaxed focus:outline-none resize-none"
                    placeholder="Hasil saran AI akan tampil di sini dan masih dapat Anda sunting sebelum diterapkan..."
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200 bg-[#F4F6FA]">
          <button
            type="button"
            onClick={() => {
              if (selectedMode) void runPolish(selectedMode);
            }}
            disabled={loading || !selectedMode}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0D2340] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Buat Ulang
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!suggestion.trim() || loading}
              onClick={() => {
                onApply(suggestion.trim());
                onClose();
              }}
              className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-lg hover:bg-[#65152C] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              Terapkan ke Dokumen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
