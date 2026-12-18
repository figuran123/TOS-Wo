import React, { useState } from 'react';
import { AlertCircle, Check, Download, RotateCcw, Upload } from 'lucide-react';
import {
  AppBackupData,
  DraftDateMode,
  DraftExternalDefaults,
  DraftNumberMode,
  DraftSignatureMode,
} from '../../types/naskah';

interface SettingsBackupViewProps {
  draftDefaults: DraftExternalDefaults;
  onSaveDraftDefaults: (next: DraftExternalDefaults) => void;
  onExportBackup: () => AppBackupData;
  onImportBackup: (data: AppBackupData) => void;
  onResetSeed: () => void;
}

export const SettingsBackupView: React.FC<SettingsBackupViewProps> = ({
  draftDefaults,
  onSaveDraftDefaults,
  onExportBackup,
  onImportBackup,
  onResetSeed,
}) => {
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleDownloadBackup = () => {
    const data = onExportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TOS-Wo-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'Berkas cadangan JSON berhasil diunduh.' });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppBackupData;
        onImportBackup(parsed);
        setStatusMsg({
          type: 'ok',
          text: 'Seluruh data draf, pegawai, profil OPD, dan preset berhasil dipulihkan.',
        });
      } catch (err) {
        setStatusMsg({
          type: 'err',
          text: err instanceof Error ? err.message : 'Gagal membaca berkas JSON cadangan.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="border-b border-slate-200/80 pb-4">
        <h1 className="text-xl font-bold text-[#0D2340] tracking-tight">
          Standar Placeholder Draf &amp; Cadangan Data
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Atur format variabel placeholder default untuk aplikasi penomoran &amp; TTE eksternal serta cadangan JSON.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-2 p-3.5 rounded-xl border text-xs ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMsg.type === 'ok' ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Standar Placeholder Aplikasi Eksternal */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-[#0D2340]">
            Standar Default Draf Baru (Integrasi Aplikasi Penomoran &amp; TTE Lain)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Setiap draf surat baru akan menggunakan pengaturan placeholder di bawah ini sehingga siap diunggah ke aplikasi persuratan resmi Anda.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Nomor Surat
            </label>
            <select
              value={draftDefaults.defaultNumberMode}
              onChange={(e) =>
                onSaveDraftDefaults({
                  ...draftDefaults,
                  defaultNumberMode: e.target.value as DraftNumberMode,
                })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="placeholder">Variabel Placeholder</option>
              <option value="kosong">Kosongkan (Titik-titik)</option>
              <option value="manual">Isi Manual</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Tanggal Surat
            </label>
            <select
              value={draftDefaults.defaultDateMode}
              onChange={(e) =>
                onSaveDraftDefaults({
                  ...draftDefaults,
                  defaultDateMode: e.target.value as DraftDateMode,
                })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="placeholder">Variabel Placeholder</option>
              <option value="kosong">Kosongkan</option>
              <option value="manual">Tanggal Hari Ini</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Blok Tanda Tangan
            </label>
            <select
              value={draftDefaults.defaultSignatureMode}
              onChange={(e) =>
                onSaveDraftDefaults({
                  ...draftDefaults,
                  defaultSignatureMode: e.target.value as DraftSignatureMode,
                })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
            >
              <option value="variabel_tte">Variabel TTE Eksternal</option>
              <option value="ruang_tte">Ruang Kosong TTE</option>
              <option value="jabatan_saja">Nama Jabatan Saja</option>
              <option value="sembunyikan">Sembunyikan Blok TTD</option>
              <option value="lengkap_opsional">Data Pejabat Lengkap</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Tag Nomor Surat</label>
            <input
              type="text"
              value={draftDefaults.nomorPlaceholder}
              onChange={(e) =>
                onSaveDraftDefaults({ ...draftDefaults, nomorPlaceholder: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Tag Tanggal Surat</label>
            <input
              type="text"
              value={draftDefaults.tanggalPlaceholder}
              onChange={(e) =>
                onSaveDraftDefaults({ ...draftDefaults, tanggalPlaceholder: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Tag Jabatan Penandatangan</label>
            <input
              type="text"
              value={draftDefaults.tteJabatanVar}
              onChange={(e) =>
                onSaveDraftDefaults({ ...draftDefaults, tteJabatanVar: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Tag QR / Tanda Tangan</label>
            <input
              type="text"
              value={draftDefaults.tteSignVar}
              onChange={(e) =>
                onSaveDraftDefaults({ ...draftDefaults, tteSignVar: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Tag Nama Penandatangan</label>
            <input
              type="text"
              value={draftDefaults.tteNamaVar}
              onChange={(e) =>
                onSaveDraftDefaults({ ...draftDefaults, tteNamaVar: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Tag NIP Penandatangan</label>
            <input
              type="text"
              value={draftDefaults.tteNipVar}
              onChange={(e) =>
                onSaveDraftDefaults({ ...draftDefaults, tteNipVar: e.target.value })
              }
              className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Backup & Restore JSON */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs">
        <h2 className="text-sm font-semibold text-[#0D2340]">
          Cadangan (Backup) &amp; Pemulihan Data JSON
        </h2>
        <p className="text-xs text-slate-600 max-w-2xl">
          Seluruh data profil OPD, master pegawai, kode klasifikasi, bundel kegiatan, draf tersimpan, dan preset desain dapat diekspor ke satu berkas JSON untuk arsip atau dipindahkan ke perangkat lain.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D2340] rounded-xl hover:bg-[#163661] shadow-xs"
          >
            <Download className="w-4 h-4" />
            Ekspor Backup JSON
          </button>

          <label className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0D2340] bg-white border border-slate-300 rounded-xl hover:border-[#7F1D3A]/45 hover:text-[#7F1D3A] cursor-pointer transition-colors">
            <Upload className="w-4 h-4" />
            Impor Backup JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="sr-only"
            />
          </label>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg ml-auto"
            >
              <RotateCcw className="w-4 h-4" />
              Reset ke Data Contoh Awal
            </button>
          ) : (
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-red-700 font-medium">Yakin reset semua data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetSeed();
                  setConfirmReset(false);
                  setStatusMsg({
                    type: 'ok',
                    text: 'Seluruh data aplikasi telah dikembalikan ke data contoh awal.',
                  });
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
