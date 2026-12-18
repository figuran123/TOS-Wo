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
import { OpdProfile, SuratRekomendasiPayload } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: SuratRekomendasiPayload;
  opd: OpdProfile;
  onOpenOrderSettings?: () => void;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: SuratRekomendasiPayload) => void;
}

export const SuratRekomendasiForm: React.FC<Props> = ({
  payload,
  opd,
  onOpenOrderSettings,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  const [showFormatEditor, setShowFormatEditor] = useState(false);

  const resetFormatBaku = () => {
    onChange({
      ...payload,
      judulCustom: 'SURAT REKOMENDASI',
      labelDasar: 'Memperhatikan / Dasar Surat',
      kalimatPembukaBaku: `Yang bertanda tangan di bawah ini Kepala ${opd.namaOpd}, berdasarkan dasar surat di atas, dengan ini memberikan REKOMENDASI kepada:`,
      labelDataLembaga: 'Data Lembaga / Penerima Rekomendasi',
      labelRincianRekomendasi: 'Dengan ketentuan / rincian rekomendasi sebagai berikut',
      kalimatPenutupBaku:
        'Demikian Surat Rekomendasi ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.',
    });
  };

  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Judul: ${payload.judulCustom || 'SURAT REKOMENDASI'}`,
            'Dasar Pertimbangan Tetap',
            'Kalimat Pembuka, Masa Berlaku & Penutup Baku',
            `Tembusan (${payload.tembusan.length})`,
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}

      {/* Bilah Kendali Format Baku & Urutan Tata Naskah Pemda */}
      {!dynamicOnly && (
        <div className="p-3.5 rounded-xl border border-[#0D2340]/15 bg-[#0D2340]/[0.03] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#0D2340]">
              Format Baku Surat Rekomendasi Aktif
            </p>
            <p className="text-[11px] text-slate-500">
              Cukup isi dasar surat, data lembaga, dan rincian rekomendasi; kalimat baku sudah siap.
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
                  Judul Naskah
                </label>
                <input
                  type="text"
                  value={payload.judulCustom}
                  onChange={(e) => onChange({ ...payload, judulCustom: e.target.value })}
                  placeholder="SURAT REKOMENDASI"
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer pb-1.5">
                  <input
                    type="checkbox"
                    checked={payload.tampilkanTujuanBlock}
                    onChange={(e) =>
                      onChange({ ...payload, tampilkanTujuanBlock: e.target.checked })
                    }
                    className="rounded border-slate-300 text-[#7F1D3A]"
                  />
                  Tampilkan Blok Tujuan (&ldquo;Kepada Yth.&rdquo;)
                </label>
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
                  Label Rincian Rekomendasi
                </label>
                <input
                  type="text"
                  value={payload.labelRincianRekomendasi}
                  onChange={(e) =>
                    onChange({ ...payload, labelRincianRekomendasi: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <AiTextarea
              label="Kalimat Pembuka Baku"
              value={payload.kalimatPembukaBaku}
              onChange={(val) => onChange({ ...payload, kalimatPembukaBaku: val })}
              docType="Surat Rekomendasi"
              fieldName="Kalimat Pembuka Baku"
              rows={2}
            />

            <AiTextarea
              label="Kalimat Penutup Baku"
              value={payload.kalimatPenutupBaku}
              onChange={(val) => onChange({ ...payload, kalimatPenutupBaku: val })}
              docType="Surat Rekomendasi"
              fieldName="Kalimat Penutup Baku"
              rows={2}
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetFormatBaku}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-300 rounded-md"
              >
                <RotateCcw className="w-3 h-3" /> Reset ke Format Baku Awal
              </button>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Opsional Tujuan jika diaktifkan */}
      {payload.tampilkanTujuanBlock && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50/70 border border-slate-200 rounded-lg">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Tujuan Surat (Yth.)
            </label>
            <input
              type="text"
              value={payload.tujuanYth}
              onChange={(e) => onChange({ ...payload, tujuanYth: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">di -</label>
            <input
              type="text"
              value={payload.tujuanDi}
              onChange={(e) => onChange({ ...payload, tujuanDi: e.target.value })}
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Dasar Surat & Tanggal Dasar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">
            {payload.labelDasar || 'Memperhatikan / Dasar Surat'}
          </label>
          {!dynamicOnly && (
            <button
              type="button"
              onClick={() => onChange({ ...payload, dasarList: [...payload.dasarList, ''] })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Poin Dasar
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Nomor Surat Pemohon / Dasar
            </label>
            <input
              type="text"
              value={payload.nomorDasarSurat}
              onChange={(e) => onChange({ ...payload, nomorDasarSurat: e.target.value })}
              placeholder="Contoh: 045/LBG/XII/2026"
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

        {!dynamicOnly &&
          payload.dasarList.map((d, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="text-xs text-slate-500 mt-2.5 w-5 tabular-nums">{idx + 1}.</span>
              <div className="flex-1">
                <AiTextarea
                  label={`Dasar Tambahan ${idx + 1}`}
                  value={d}
                  onChange={(val) => {
                    const next = [...payload.dasarList];
                    next[idx] = val;
                    onChange({ ...payload, dasarList: next });
                  }}
                  docType="Surat Rekomendasi"
                  fieldName={`Dasar Rekomendasi ${idx + 1}`}
                  rows={2}
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...payload,
                    dasarList: payload.dasarList.filter((_, i) => i !== idx),
                  })
                }
                className="p-1.5 mt-6 text-slate-400 hover:text-red-600"
                title="Hapus poin dasar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
      </div>

      {/* Data Lembaga */}
      <div className="space-y-2.5 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">
            {payload.labelDataLembaga || 'Data Lembaga / Penerima Rekomendasi'}
          </label>
          {!dynamicOnly && (
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...payload,
                  dataLembaga: [
                    ...payload.dataLembaga,
                    { id: createId('rek-lbg'), label: 'Data Tambahan', nilai: '' },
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
                  placeholder={`Isi ${row.label || 'data lembaga'}...`}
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
                  placeholder="Label (mis. Nama Lembaga)"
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
                  placeholder="Isi data lembaga..."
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

      {/* Rincian Rekomendasi */}
      <div className="space-y-2 pt-3 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">
            {payload.labelRincianRekomendasi || 'Rincian Rekomendasi'}
          </label>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...payload,
                rincianRekomendasiList: [...payload.rincianRekomendasiList, ''],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Poin Rekomendasi
          </button>
        </div>

        {payload.rincianRekomendasiList.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="text-xs text-slate-500 mt-2.5 w-5 tabular-nums">{idx + 1}.</span>
            <div className="flex-1">
              <AiTextarea
                label={`Poin Rekomendasi ${idx + 1}`}
                value={item}
                onChange={(val) => {
                  const next = [...payload.rincianRekomendasiList];
                  next[idx] = val;
                  onChange({ ...payload, rincianRekomendasiList: next });
                }}
                docType="Surat Rekomendasi"
                fieldName={`Rincian Rekomendasi ${idx + 1}`}
                rows={2}
              />
            </div>
            {payload.rincianRekomendasiList.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...payload,
                    rincianRekomendasiList: payload.rincianRekomendasiList.filter(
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
          {/* Masa Berlaku / Ketentuan Lain */}
          <AiTextarea
            label="Masa Berlaku / Data Ketentuan Tambahan"
            value={payload.masaBerlakuKetentuan}
            onChange={(val) => onChange({ ...payload, masaBerlakuKetentuan: val })}
            docType="Surat Rekomendasi"
            fieldName="Masa Berlaku dan Ketentuan"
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
