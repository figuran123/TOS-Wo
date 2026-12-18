import React, { useState } from 'react';
import {
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  DocumentLayoutConfig,
  OpdProfile,
  SuratPermohonanPayload,
} from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: SuratPermohonanPayload;
  opd: OpdProfile;
  headerBlockStyle?: DocumentLayoutConfig['headerBlockStyle'];
  onChangeHeaderBlockStyle?: (style: DocumentLayoutConfig['headerBlockStyle']) => void;
  onOpenOrderSettings?: () => void;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: SuratPermohonanPayload) => void;
}

export const SuratPermohonanForm: React.FC<Props> = ({
  payload,
  headerBlockStyle,
  onChangeHeaderBlockStyle,
  onOpenOrderSettings,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  const [showFormatEditor, setShowFormatEditor] = useState(false);

  const resetFormatBaku = () => {
    onChange({
      ...payload,
      formatMode: 'dinas_lengkap',
      judulCustom: 'SURAT PERMOHONAN',
      labelDasar: 'Dasar Surat / Rujukan',
      labelDataLembaga: 'Identitas Pemohon / Lembaga Terkait',
      labelRincianPermohonan: 'Rincian Permohonan',
      kalimatPembukaBaku:
        'Dengan hormat, berdasarkan rujukan dan ketentuan tersebut di atas, bersama ini kami mengajukan permohonan fasilitasi/persetujuan sebagai berikut:',
      kalimatPenutupBaku:
        'Demikian surat permohonan ini kami sampaikan. Atas perhatian, dukungan, dan perkenan Bapak/Ibu, kami ucapkan terima kasih.',
    });
  };

  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Mode: ${payload.formatMode === 'dinas_lengkap' ? 'Surat Dinas' : 'Judul Tengah'}`,
            `Sifat: ${payload.sifat}`,
            `Lampiran: ${payload.lampiran || '-'}`,
            'Kalimat Pembuka & Penutup Baku',
            `Tembusan (${payload.tembusan.length})`,
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}

      {/* Bilah Kendali Format Baku & Urutan Tata Naskah */}
      {!dynamicOnly && (
        <div className="p-3.5 rounded-xl border border-[#0D2340]/15 bg-[#0D2340]/[0.03] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#0D2340]">Mode Format Baku Surat Permohonan</p>
            <p className="text-[11px] text-slate-500">
              Isi data pemohon & rincian di bawah, atau ubah kalimat baku sesuai format OPD.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {onOpenOrderSettings && (
              <button
                type="button"
                onClick={onOpenOrderSettings}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#0D2340] bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <ArrowUpDown className="w-3.5 h-3.5" /> Urutan Tata Naskah
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFormatEditor((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#7F1D3A] bg-white border border-[#7F1D3A]/30 rounded-lg hover:bg-[#FDF2F5]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Edit Format Baku
              {showFormatEditor ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {showFormatEditor && (
          <div className="pt-3 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Gaya Kepala Surat Permohonan
                </label>
                <select
                  value={payload.formatMode}
                  onChange={(e) =>
                    onChange({
                      ...payload,
                      formatMode: e.target.value as SuratPermohonanPayload['formatMode'],
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="dinas_lengkap">Surat Dinas (Sifat, Lampiran, Hal & Yth.)</option>
                  <option value="judul_tengah">Judul Tengah (SURAT PERMOHONAN + Nomor)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Judul Naskah (Mode Judul Tengah)
                </label>
                <input
                  type="text"
                  value={payload.judulCustom}
                  onChange={(e) => onChange({ ...payload, judulCustom: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Label Bagian Dasar
                </label>
                <input
                  type="text"
                  value={payload.labelDasar}
                  onChange={(e) => onChange({ ...payload, labelDasar: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Label Data Lembaga
                </label>
                <input
                  type="text"
                  value={payload.labelDataLembaga}
                  onChange={(e) => onChange({ ...payload, labelDataLembaga: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">
                  Label Rincian Permohonan
                </label>
                <input
                  type="text"
                  value={payload.labelRincianPermohonan}
                  onChange={(e) =>
                    onChange({ ...payload, labelRincianPermohonan: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <AiTextarea
              label="Kalimat Pembuka Baku"
              value={payload.kalimatPembukaBaku}
              onChange={(val) => onChange({ ...payload, kalimatPembukaBaku: val })}
              docType="Surat Permohonan"
              fieldName="Kalimat Pembuka Baku"
              rows={2}
            />

            <AiTextarea
              label="Kalimat Penutup Baku"
              value={payload.kalimatPenutupBaku}
              onChange={(val) => onChange({ ...payload, kalimatPenutupBaku: val })}
              docType="Surat Permohonan"
              fieldName="Kalimat Penutup Baku"
              rows={2}
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetFormatBaku}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-300 rounded-md"
              >
                <RotateCcw className="w-3 h-3" /> Reset Kalimat Format Baku
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Metadata Surat & Tujuan */}
      {!dynamicOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Sifat Surat</label>
            <select
              value={payload.sifat}
              onChange={(e) => onChange({ ...payload, sifat: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="Biasa">Biasa</option>
              <option value="Penting">Penting</option>
              <option value="Segera">Segera</option>
              <option value="Rahasia">Rahasia</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Lampiran</label>
            <input
              type="text"
              value={payload.lampiran}
              onChange={(e) => onChange({ ...payload, lampiran: e.target.value })}
              placeholder="- atau 1 (satu) berkas"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Hal / Perihal</label>
        <input
          type="text"
          value={payload.hal}
          onChange={(e) => onChange({ ...payload, hal: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1">Tujuan (Yth.)</label>
          <input
            type="text"
            value={payload.tujuanYth}
            onChange={(e) => onChange({ ...payload, tujuanYth: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">di - (Kota/Tempat)</label>
          <input
            type="text"
            value={payload.tujuanDi}
            onChange={(e) => onChange({ ...payload, tujuanDi: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      {onChangeHeaderBlockStyle && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
          <span className="text-[11px] font-medium text-slate-600">
            Letak Tujuan (&ldquo;Yth.&rdquo;) di Surat:
          </span>
          <select
            value={
              headerBlockStyle === 'bertumpuk_kiri'
                ? 'bawah_sifat_kiri'
                : headerBlockStyle || 'sejajar_kiri_kanan'
            }
            onChange={(e) =>
              onChangeHeaderBlockStyle(
                e.target.value as DocumentLayoutConfig['headerBlockStyle']
              )
            }
            className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md font-medium text-slate-800"
          >
            <option value="sejajar_kiri_kanan">Sejajar Kanan (Samping Hal)</option>
            <option value="bawah_sifat_kiri">Di Bawah Sifat/Lampiran/Hal (Kiri)</option>
            <option value="bawah_sifat_indent">Di Bawah Sifat/Lampiran/Hal (Sejajar Isi)</option>
            <option value="bawah_sifat_kanan">Di Bawah Sifat/Lampiran/Hal (Kanan)</option>
          </select>
        </div>
      )}

      {/* Dasar Surat / Rujukan */}
      <div className="space-y-2.5 pt-3 border-t border-slate-200">
        <label className="block text-xs font-semibold text-slate-800">
          {payload.labelDasar || 'Dasar Surat / Rujukan'}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Nomor Surat Dasar / Rujukan
            </label>
            <input
              type="text"
              value={payload.nomorDasarSurat}
              onChange={(e) => onChange({ ...payload, nomorDasarSurat: e.target.value })}
              placeholder="Contoh: 421/015/YYS/XII/2026"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Tanggal Dasar Surat
            </label>
            <input
              type="date"
              value={payload.tanggalDasarSurat}
              onChange={(e) => onChange({ ...payload, tanggalDasarSurat: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <AiTextarea
          label="Uraian Dasar / Pertimbangan"
          value={payload.uraianDasar}
          onChange={(val) => onChange({ ...payload, uraianDasar: val })}
          docType="Surat Permohonan"
          fieldName="Uraian Dasar Permohonan"
          rows={2}
        />
      </div>

      {/* Data Lembaga / Pemohon */}
      <div className="space-y-2.5 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">
            {payload.labelDataLembaga || 'Data Lembaga / Pemohon'}
          </label>
          {!dynamicOnly && (
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...payload,
                  dataLembaga: [
                    ...payload.dataLembaga,
                    { id: createId('lbg'), label: 'Keterangan Lain', nilai: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Baris Data
            </button>
          )}
        </div>

        <div className="space-y-2">
          {payload.dataLembaga.map((row, idx) =>
            dynamicOnly ? (
              <div key={row.id}>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  {row.label || `Baris ${idx + 1}`}
                </label>
                <input
                  type="text"
                  value={row.nilai}
                  onChange={(e) => {
                    const next = [...payload.dataLembaga];
                    next[idx] = { ...row, nilai: e.target.value };
                    onChange({ ...payload, dataLembaga: next });
                  }}
                  placeholder={`Isi ${row.label || 'data'}...`}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
            ) : (
              <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={row.label}
                  onChange={(e) => {
                    const next = [...payload.dataLembaga];
                    next[idx] = { ...row, label: e.target.value };
                    onChange({ ...payload, dataLembaga: next });
                  }}
                  placeholder="Nama Kolom"
                  className="col-span-5 px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  value={row.nilai}
                  onChange={(e) => {
                    const next = [...payload.dataLembaga];
                    next[idx] = { ...row, nilai: e.target.value };
                    onChange({ ...payload, dataLembaga: next });
                  }}
                  placeholder="Isi data..."
                  className="col-span-6 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...payload,
                      dataLembaga: payload.dataLembaga.filter((r) => r.id !== row.id),
                    })
                  }
                  className="col-span-1 p-1.5 text-slate-400 hover:text-red-600 flex justify-center"
                  title="Hapus baris"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {/* Rincian Permohonan */}
      <div className="space-y-2 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">
            {payload.labelRincianPermohonan || 'Rincian Permohonan'}
          </label>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...payload,
                rincianPermohonanList: [...payload.rincianPermohonanList, ''],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Poin
          </button>
        </div>

        {payload.rincianPermohonanList.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="text-xs text-slate-500 mt-2.5 w-5 tabular-nums">{idx + 1}.</span>
            <div className="flex-1">
              <AiTextarea
                label={`Poin Permohonan ${idx + 1}`}
                value={item}
                onChange={(val) => {
                  const next = [...payload.rincianPermohonanList];
                  next[idx] = val;
                  onChange({ ...payload, rincianPermohonanList: next });
                }}
                docType="Surat Permohonan"
                fieldName={`Rincian Permohonan Poin ${idx + 1}`}
                rows={2}
              />
            </div>
            {payload.rincianPermohonanList.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...payload,
                    rincianPermohonanList: payload.rincianPermohonanList.filter(
                      (_, i) => i !== idx
                    ),
                  })
                }
                className="p-1.5 mt-6 text-slate-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {!dynamicOnly && (
        <>
          <AiTextarea
            label="Keterangan / Paragraf Tambahan (Opsional)"
            value={payload.paragrafTambahan}
            onChange={(val) => onChange({ ...payload, paragrafTambahan: val })}
            docType="Surat Permohonan"
            fieldName="Paragraf Tambahan"
            rows={2}
          />

          {/* Tembusan */}
          <div className="space-y-2 pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-800">Tembusan (Opsional)</label>
              <button
                type="button"
                onClick={() => onChange({ ...payload, tembusan: [...payload.tembusan, ''] })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Tembusan
              </button>
            </div>
            {payload.tembusan.map((t, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  value={t}
                  onChange={(e) => {
                    const next = [...payload.tembusan];
                    next[idx] = e.target.value;
                    onChange({ ...payload, tembusan: next });
                  }}
                  placeholder="Contoh: Arsip."
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...payload,
                      tembusan: payload.tembusan.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
