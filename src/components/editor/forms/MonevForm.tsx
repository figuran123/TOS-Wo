import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { MonevPayload, MonevStatus } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { PhotoUploader } from './PhotoUploader';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: MonevPayload;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: MonevPayload) => void;
}

export const MonevForm: React.FC<Props> = ({
  payload,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  const moveItem = (catIdx: number, itemIdx: number, dir: -1 | 1) => {
    const cat = payload.instrumenKategori[catIdx];
    const targetIdx = itemIdx + dir;
    if (targetIdx < 0 || targetIdx >= cat.items.length) return;
    const nextItems = [...cat.items];
    const temp = nextItems[itemIdx];
    nextItems[itemIdx] = nextItems[targetIdx];
    nextItems[targetIdx] = temp;

    const nextCats = [...payload.instrumenKategori];
    nextCats[catIdx] = { ...cat, items: nextItems };
    onChange({ ...payload, instrumenKategori: nextCats });
  };

  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Mode Penilaian: ${payload.modePenilaian === 'status' ? 'Status Kepatuhan' : 'Skor 1–4'}`,
            'Rekomendasi Tindak Lanjut Baku',
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Objek / Program Sasaran</label>
        <input
          type="text"
          value={payload.objekSasaran}
          onChange={(e) => onChange({ ...payload, objekSasaran: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Unit Kerja Sasaran</label>
          <input
            type="text"
            value={payload.unitSasaran}
            onChange={(e) => onChange({ ...payload, unitSasaran: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Kunjungan</label>
          <input
            type="date"
            value={payload.tanggalKunjungan}
            onChange={(e) => onChange({ ...payload, tanggalKunjungan: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Alamat / Lokasi Kunjungan</label>
        <input
          type="text"
          value={payload.alamatLokasi}
          onChange={(e) => onChange({ ...payload, alamatLokasi: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

      {/* Tim Evaluator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">Tim Evaluator</label>
          <button
            type="button"
            onClick={() => onChange({ ...payload, timEvaluator: [...payload.timEvaluator, ''] })}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Anggota Tim
          </button>
        </div>
        {payload.timEvaluator.map((ev, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              type="text"
              value={ev}
              onChange={(e) => {
                const next = [...payload.timEvaluator];
                next[idx] = e.target.value;
                onChange({ ...payload, timEvaluator: next });
              }}
              placeholder="Nama — Jabatan Evaluator"
              className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...payload,
                  timEvaluator: payload.timEvaluator.filter((_, i) => i !== idx),
                })
              }
              className="p-1.5 text-slate-400 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Mode Penilaian & Instrumen */}
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-semibold text-slate-800">Instrumen Penilaian Dinamis</label>
          <div className="flex items-center gap-2">
            {!dynamicOnly && (
              <select
                value={payload.modePenilaian}
                onChange={(e) =>
                  onChange({ ...payload, modePenilaian: e.target.value as 'status' | 'skor' })
                }
                className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="status">Mode Status (Sesuai / Sebagian / Belum)</option>
                <option value="skor">Mode Skor Angka (1 – 4)</option>
              </select>
            )}
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...payload,
                  instrumenKategori: [
                    ...payload.instrumenKategori,
                    {
                      id: createId('cat'),
                      namaKategori: 'Kategori Penilaian Baru',
                      items: [
                        {
                          id: createId('item'),
                          indikator: '',
                          status: 'Sesuai',
                          skor: 4,
                          catatan: '',
                        },
                      ],
                    },
                  ],
                })
              }
              className="btn-tactile inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Kategori
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {payload.instrumenKategori.map((cat, catIdx) => (
            <div key={cat.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50/70 space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={cat.namaKategori}
                  onChange={(e) => {
                    const next = [...payload.instrumenKategori];
                    next[catIdx] = { ...cat, namaKategori: e.target.value };
                    onChange({ ...payload, instrumenKategori: next });
                  }}
                  className="flex-1 px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-300 rounded"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = [...payload.instrumenKategori];
                    next[catIdx] = {
                      ...cat,
                      items: [
                        ...cat.items,
                        { id: createId('item'), indikator: '', status: 'Sesuai', skor: 4, catatan: '' },
                      ],
                    };
                    onChange({ ...payload, instrumenKategori: next });
                  }}
                  className="px-2.5 py-1.5 text-xs font-semibold text-[#0D2340] bg-white border border-slate-300 rounded hover:border-[#7F1D3A]/40 hover:bg-[#FDF2F5] hover:text-[#7F1D3A] whitespace-nowrap shrink-0"
                >
                  + Indikator
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...payload,
                      instrumenKategori: payload.instrumenKategori.filter((c) => c.id !== cat.id),
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-red-600"
                  title="Hapus kategori"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {cat.items.map((item, itemIdx) => (
                  <div key={item.id} className="p-2.5 bg-white border border-slate-200 rounded space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-xs text-slate-500 mt-1.5 w-4 tabular-nums">
                        {itemIdx + 1}.
                      </span>
                      <input
                        type="text"
                        value={item.indikator}
                        onChange={(e) => {
                          const nextCats = [...payload.instrumenKategori];
                          const nextItems = [...cat.items];
                          nextItems[itemIdx] = { ...item, indikator: e.target.value };
                          nextCats[catIdx] = { ...cat, items: nextItems };
                          onChange({ ...payload, instrumenKategori: nextCats });
                        }}
                        placeholder="Indikator / pertanyaan evaluasi..."
                        className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded"
                      />
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveItem(catIdx, itemIdx, -1)}
                          className="p-1 text-slate-400 hover:text-slate-700"
                          title="Naikkan"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(catIdx, itemIdx, 1)}
                          className="p-1 text-slate-400 hover:text-slate-700"
                          title="Turunkan"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const nextCats = [...payload.instrumenKategori];
                            nextCats[catIdx] = {
                              ...cat,
                              items: cat.items.filter((it) => it.id !== item.id),
                            };
                            onChange({ ...payload, instrumenKategori: nextCats });
                          }}
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Hapus indikator"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pl-6">
                      {payload.modePenilaian === 'status' ? (
                        <select
                          value={item.status}
                          onChange={(e) => {
                            const nextCats = [...payload.instrumenKategori];
                            const nextItems = [...cat.items];
                            nextItems[itemIdx] = {
                              ...item,
                              status: e.target.value as MonevStatus,
                            };
                            nextCats[catIdx] = { ...cat, items: nextItems };
                            onChange({ ...payload, instrumenKategori: nextCats });
                          }}
                          className="px-2 py-1 text-xs border border-slate-300 rounded"
                        >
                          <option value="Sesuai">Sesuai</option>
                          <option value="Sebagian">Sebagian</option>
                          <option value="Belum Sesuai">Belum Sesuai</option>
                          <option value="Tidak Berlaku">Tidak Berlaku</option>
                        </select>
                      ) : (
                        <select
                          value={item.skor}
                          onChange={(e) => {
                            const nextCats = [...payload.instrumenKategori];
                            const nextItems = [...cat.items];
                            nextItems[itemIdx] = { ...item, skor: Number(e.target.value) };
                            nextCats[catIdx] = { ...cat, items: nextItems };
                            onChange({ ...payload, instrumenKategori: nextCats });
                          }}
                          className="px-2 py-1 text-xs border border-slate-300 rounded tabular-nums"
                        >
                          <option value={4}>Skor 4 (Sangat Baik)</option>
                          <option value={3}>Skor 3 (Baik)</option>
                          <option value={2}>Skor 2 (Cukup)</option>
                          <option value={1}>Skor 1 (Kurang)</option>
                        </select>
                      )}
                      <input
                        type="text"
                        value={item.catatan}
                        onChange={(e) => {
                          const nextCats = [...payload.instrumenKategori];
                          const nextItems = [...cat.items];
                          nextItems[itemIdx] = { ...item, catatan: e.target.value };
                          nextCats[catIdx] = { ...cat, items: nextItems };
                          onChange({ ...payload, instrumenKategori: nextCats });
                        }}
                        placeholder="Catatan temuan lapangan..."
                        className="sm:col-span-2 px-2 py-1 text-xs border border-slate-300 rounded"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AiTextarea
        label="Ringkasan Temuan Utama"
        value={payload.temuanUtama}
        onChange={(val) => onChange({ ...payload, temuanUtama: val })}
        docType="Laporan Monev"
        fieldName="Temuan Utama"
        rows={3}
      />

      {!dynamicOnly && (
        <AiTextarea
          label="Rekomendasi Tindak Lanjut"
          value={payload.rekomendasiTindakLanjut}
          onChange={(val) => onChange({ ...payload, rekomendasiTindakLanjut: val })}
          docType="Laporan Monev"
          fieldName="Rekomendasi Tindak Lanjut"
          rows={3}
        />
      )}

      {/* Penandatangan 2 Kolom */}
      <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 border border-slate-200 rounded-lg space-y-2">
          <div className="text-xs font-semibold text-slate-800">Pihak yang Dimonev (Kiri)</div>
          <input
            type="text"
            value={payload.pihakDimonev.nama}
            onChange={(e) =>
              onChange({
                ...payload,
                pihakDimonev: { ...payload.pihakDimonev, nama: e.target.value },
              })
            }
            placeholder="Nama Pejabat / Perwakilan"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
          <input
            type="text"
            value={payload.pihakDimonev.nip}
            onChange={(e) =>
              onChange({
                ...payload,
                pihakDimonev: { ...payload.pihakDimonev, nip: e.target.value },
              })
            }
            placeholder="NIP"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono"
          />
          <input
            type="text"
            value={payload.pihakDimonev.jabatan}
            onChange={(e) =>
              onChange({
                ...payload,
                pihakDimonev: { ...payload.pihakDimonev, jabatan: e.target.value },
              })
            }
            placeholder="Jabatan"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
        </div>

        <div className="p-3 border border-slate-200 rounded-lg space-y-2">
          <div className="text-xs font-semibold text-slate-800">Ketua Tim Evaluator (Kanan)</div>
          <input
            type="text"
            value={payload.ketuaTimMonev.nama}
            onChange={(e) =>
              onChange({
                ...payload,
                ketuaTimMonev: { ...payload.ketuaTimMonev, nama: e.target.value },
              })
            }
            placeholder="Nama Ketua Tim"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
          <input
            type="text"
            value={payload.ketuaTimMonev.nip}
            onChange={(e) =>
              onChange({
                ...payload,
                ketuaTimMonev: { ...payload.ketuaTimMonev, nip: e.target.value },
              })
            }
            placeholder="NIP"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono"
          />
          <input
            type="text"
            value={payload.ketuaTimMonev.jabatan}
            onChange={(e) =>
              onChange({
                ...payload,
                ketuaTimMonev: { ...payload.ketuaTimMonev, jabatan: e.target.value },
              })
            }
            placeholder="Jabatan"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
        </div>
      </div>

      <PhotoUploader
        label="Lampiran Foto Bukti Lapangan"
        photos={payload.fotoBukti}
        onChange={(photos) => onChange({ ...payload, fotoBukti: photos })}
      />
    </div>
  );
};
