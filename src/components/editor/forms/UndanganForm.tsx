import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DocumentLayoutConfig, UndanganPayload } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: UndanganPayload;
  headerBlockStyle?: DocumentLayoutConfig['headerBlockStyle'];
  onChangeHeaderBlockStyle?: (style: DocumentLayoutConfig['headerBlockStyle']) => void;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: UndanganPayload) => void;
}

const OPENING_SNIPPETS = [
  {
    label: 'Rapat Koordinasi',
    text: 'Dengan hormat, dalam rangka koordinasi pelaksanaan program kerja perangkat daerah, bersama ini kami mengharap kehadiran Bapak/Ibu/Saudara pada pertemuan yang akan dilaksanakan pada:',
  },
  {
    label: 'Undangan Evaluasi',
    text: 'Sehubungan dengan agenda evaluasi capaian kinerja triwulan berjalan, dengan hormat kami mengundang Bapak/Ibu/Saudara untuk hadir pada kegiatan yang diselenggarakan pada:',
  },
];

export const UndanganForm: React.FC<Props> = ({
  payload,
  headerBlockStyle,
  onChangeHeaderBlockStyle,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Sifat: ${payload.sifat}`,
            `Lampiran: ${payload.lampiran || '-'}`,
            'Paragraf Pembuka & Penutup Baku',
            `Pakaian: ${payload.pakaianCatatan || '-'}`,
            `Tembusan (${payload.tembusan.length})`,
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}

      {!dynamicOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Sifat Surat</label>
          <select
            value={payload.sifat}
            onChange={(e) =>
              onChange({ ...payload, sifat: e.target.value as UndanganPayload['sifat'] })
            }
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
        <label className="block text-xs font-medium text-slate-700 mb-1">Perihal / Hal</label>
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

      {/* Lampiran Penerima Undangan */}
      <div className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2.5">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={payload.gunakanLampiranPenerima}
            onChange={(e) =>
              onChange({ ...payload, gunakanLampiranPenerima: e.target.checked })
            }
            className="rounded border-slate-300 text-[#7F1D3A]"
          />
          Gunakan Lampiran Daftar Penerima Undangan (Halaman Kedua)
        </label>

        {payload.gunakanLampiranPenerima && (
          <div className="space-y-2">
            {payload.daftarPenerimaLampiran.map((item, idx) => (
              <div key={item.id} className="flex gap-2 items-center">
                <span className="text-xs text-slate-500 w-5 tabular-nums">{idx + 1}.</span>
                <input
                  type="text"
                  value={item.namaJabatan}
                  onChange={(e) => {
                    const next = [...payload.daftarPenerimaLampiran];
                    next[idx] = { ...item, namaJabatan: e.target.value };
                    onChange({ ...payload, daftarPenerimaLampiran: next });
                  }}
                  placeholder="Nama / Jabatan"
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <input
                  type="text"
                  value={item.instansi}
                  onChange={(e) => {
                    const next = [...payload.daftarPenerimaLampiran];
                    next[idx] = { ...item, instansi: e.target.value };
                    onChange({ ...payload, daftarPenerimaLampiran: next });
                  }}
                  placeholder="Instansi / Unit"
                  className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...payload,
                      daftarPenerimaLampiran: payload.daftarPenerimaLampiran.filter(
                        (r) => r.id !== item.id
                      ),
                    })
                  }
                  className="p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...payload,
                  daftarPenerimaLampiran: [
                    ...payload.daftarPenerimaLampiran,
                    { id: createId('und'), namaJabatan: '', instansi: '' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Penerima Lampiran
            </button>
          </div>
        )}
      </div>

      {!dynamicOnly && (
        <div className="space-y-1.5">
          <AiTextarea
            label="Paragraf Pembuka"
            value={payload.paragrafPembuka}
            onChange={(val) => onChange({ ...payload, paragrafPembuka: val })}
            docType="Surat Undangan"
            fieldName="Paragraf Pembuka"
            rows={3}
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500">Frasa baku cepat:</span>
            {OPENING_SNIPPETS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => onChange({ ...payload, paragrafPembuka: s.text })}
                className="text-[11px] font-medium text-[#0D2340] bg-[#0D2340]/[0.05] hover:bg-[#7F1D3A] hover:text-white px-2 py-0.5 rounded transition-colors"
              >
                + {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Hari / Tanggal</label>
          <input
            type="text"
            value={payload.hariTanggal}
            onChange={(e) => onChange({ ...payload, hariTanggal: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Pukul</label>
          <input
            type="text"
            value={payload.waktu}
            onChange={(e) => onChange({ ...payload, waktu: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Tempat</label>
        <input
          type="text"
          value={payload.tempat}
          onChange={(e) => onChange({ ...payload, tempat: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

      <AiTextarea
        label="Acara / Agenda"
        value={payload.agenda}
        onChange={(val) => onChange({ ...payload, agenda: val })}
        docType="Surat Undangan"
        fieldName="Agenda Acara"
        rows={2}
      />

      {!dynamicOnly && (
        <>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Pakaian / Catatan</label>
            <input
              type="text"
              value={payload.pakaianCatatan}
              onChange={(e) => onChange({ ...payload, pakaianCatatan: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>

          <AiTextarea
            label="Paragraf Penutup"
            value={payload.paragrafPenutup}
            onChange={(val) => onChange({ ...payload, paragrafPenutup: val })}
            docType="Surat Undangan"
            fieldName="Paragraf Penutup"
            rows={2}
          />

          {/* Tembusan */}
          <div className="space-y-2 pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0D2340]">Tembusan (Opsional)</label>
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
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({ ...payload, tembusan: payload.tembusan.filter((_, i) => i !== idx) })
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
