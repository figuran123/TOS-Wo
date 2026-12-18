import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { NotulenPayload } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: NotulenPayload;
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: NotulenPayload) => void;
}

export const NotulenForm: React.FC<Props> = ({
  payload,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  return (
    <div className="space-y-4">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={['Kalimat Pembukaan Rapat Baku terisi otomatis']}
          onShowAllFields={onShowAllFields}
        />
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Sidang / Rapat / Acara</label>
        <input
          type="text"
          value={payload.acara}
          onChange={(e) => onChange({ ...payload, acara: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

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
          <label className="block text-xs font-medium text-slate-700 mb-1">Waktu</label>
          <input
            type="text"
            value={payload.waktu}
            onChange={(e) => onChange({ ...payload, waktu: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Tempat</label>
          <input
            type="text"
            value={payload.tempat}
            onChange={(e) => onChange({ ...payload, tempat: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Jumlah Peserta</label>
          <input
            type="text"
            value={payload.jumlahPeserta}
            onChange={(e) => onChange({ ...payload, jumlahPeserta: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Pimpinan Rapat</label>
          <input
            type="text"
            value={payload.pimpinanRapat}
            onChange={(e) => onChange({ ...payload, pimpinanRapat: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Notulis</label>
          <input
            type="text"
            value={payload.notulis}
            onChange={(e) => onChange({ ...payload, notulis: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      </div>

      {!dynamicOnly && (
        <AiTextarea
          label="I. Pembukaan"
          value={payload.pembukaan}
          onChange={(val) => onChange({ ...payload, pembukaan: val })}
          docType="Notulen Rapat"
          fieldName="Pembukaan"
          rows={2}
        />
      )}

      <AiTextarea
        label="II. Poin Pembahasan / Jalannya Rapat"
        value={payload.pembahasan}
        onChange={(val) => onChange({ ...payload, pembahasan: val })}
        docType="Notulen Rapat"
        fieldName="Pembahasan Rapat"
        rows={5}
      />

      <AiTextarea
        label="III. Keputusan dan Kesimpulan"
        value={payload.keputusanKesimpulan}
        onChange={(val) => onChange({ ...payload, keputusanKesimpulan: val })}
        docType="Notulen Rapat"
        fieldName="Keputusan & Kesimpulan"
        rows={3}
      />

      {/* Rencana Tindak Lanjut */}
      <div className="pt-3 border-t border-slate-200 space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-800">
            IV. Tabel Rencana Tindak Lanjut
          </label>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...payload,
                tindakLanjut: [
                  ...payload.tindakLanjut,
                  {
                    id: createId('tl'),
                    pokokMasalah: '',
                    tindakLanjut: '',
                    pic: '',
                    batasWaktu: '',
                    status: 'Belum',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Baris
          </button>
        </div>

        <div className="space-y-2.5">
          {payload.tindakLanjut.map((row, idx) => (
            <div key={row.id} className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  Item #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...payload,
                      tindakLanjut: payload.tindakLanjut.filter((r) => r.id !== row.id),
                    })
                  }
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={row.pokokMasalah}
                  onChange={(e) => {
                    const next = [...payload.tindakLanjut];
                    next[idx] = { ...row, pokokMasalah: e.target.value };
                    onChange({ ...payload, tindakLanjut: next });
                  }}
                  placeholder="Pokok Masalah"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <input
                  type="text"
                  value={row.tindakLanjut}
                  onChange={(e) => {
                    const next = [...payload.tindakLanjut];
                    next[idx] = { ...row, tindakLanjut: e.target.value };
                    onChange({ ...payload, tindakLanjut: next });
                  }}
                  placeholder="Rencana Tindak Lanjut"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={row.pic}
                  onChange={(e) => {
                    const next = [...payload.tindakLanjut];
                    next[idx] = { ...row, pic: e.target.value };
                    onChange({ ...payload, tindakLanjut: next });
                  }}
                  placeholder="PIC / Penanggung Jawab"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <input
                  type="date"
                  value={row.batasWaktu}
                  onChange={(e) => {
                    const next = [...payload.tindakLanjut];
                    next[idx] = { ...row, batasWaktu: e.target.value };
                    onChange({ ...payload, tindakLanjut: next });
                  }}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                />
                <select
                  value={row.status}
                  onChange={(e) => {
                    const next = [...payload.tindakLanjut];
                    next[idx] = {
                      ...row,
                      status: e.target.value as 'Belum' | 'Proses' | 'Selesai',
                    };
                    onChange({ ...payload, tindakLanjut: next });
                  }}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded"
                >
                  <option value="Belum">Belum</option>
                  <option value="Proses">Proses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tanda Tangan 2 Kolom */}
      <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 border border-slate-200 rounded-lg space-y-2">
          <div className="text-xs font-semibold text-slate-800">Penandatangan Kiri (Notulis)</div>
          <input
            type="text"
            value={payload.notulisTtd.nama}
            onChange={(e) =>
              onChange({
                ...payload,
                notulisTtd: { ...payload.notulisTtd, nama: e.target.value },
              })
            }
            placeholder="Nama Notulis"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
          <input
            type="text"
            value={payload.notulisTtd.nip}
            onChange={(e) =>
              onChange({
                ...payload,
                notulisTtd: { ...payload.notulisTtd, nip: e.target.value },
              })
            }
            placeholder="NIP"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono"
          />
          <input
            type="text"
            value={payload.notulisTtd.jabatan}
            onChange={(e) =>
              onChange({
                ...payload,
                notulisTtd: { ...payload.notulisTtd, jabatan: e.target.value },
              })
            }
            placeholder="Jabatan"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
        </div>

        <div className="p-3 border border-slate-200 rounded-lg space-y-2">
          <div className="text-xs font-semibold text-slate-800">
            Penandatangan Kanan (Pimpinan Rapat)
          </div>
          <input
            type="text"
            value={payload.pimpinanTtd.nama}
            onChange={(e) =>
              onChange({
                ...payload,
                pimpinanTtd: { ...payload.pimpinanTtd, nama: e.target.value },
              })
            }
            placeholder="Nama Pimpinan Rapat"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
          <input
            type="text"
            value={payload.pimpinanTtd.nip}
            onChange={(e) =>
              onChange({
                ...payload,
                pimpinanTtd: { ...payload.pimpinanTtd, nip: e.target.value },
              })
            }
            placeholder="NIP"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono"
          />
          <input
            type="text"
            value={payload.pimpinanTtd.jabatan}
            onChange={(e) =>
              onChange({
                ...payload,
                pimpinanTtd: { ...payload.pimpinanTtd, jabatan: e.target.value },
              })
            }
            placeholder="Jabatan"
            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
          />
        </div>
      </div>
    </div>
  );
};
