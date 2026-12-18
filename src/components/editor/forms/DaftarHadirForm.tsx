import React, { useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import { DaftarHadirPayload, Employee } from '../../../types/naskah';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: DaftarHadirPayload;
  employees: Employee[];
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: DaftarHadirPayload) => void;
}

export const DaftarHadirForm: React.FC<Props> = ({
  payload,
  employees,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState('');

  const addFromMaster = () => {
    const emp = employees.find((e) => e.id === selectedEmpId);
    if (!emp) return;
    onChange({
      ...payload,
      pesertaList: [
        ...payload.pesertaList,
        {
          id: createId('dh'),
          nama: emp.nama,
          jenisKelamin: '',
          nipJabatan: `${emp.nip} / ${emp.jabatan}`,
          instansi: emp.unitKerja,
          noHp: emp.noHp || '',
          keterangan: '',
        },
      ],
    });
    setSelectedEmpId('');
  };

  return (
    <div className="space-y-5">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Judul: ${payload.judulFormat}`,
            `TTD: ${payload.signatureMode === 'zigzag' ? 'Zig-Zag' : 'Lurus'}`,
            `Label Bawah: ${payload.penanggungJawabLabel}`,
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}

      {!dynamicOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Format Judul</label>
            <select
              value={payload.judulFormat}
              onChange={(e) =>
                onChange({
                  ...payload,
                  judulFormat: e.target.value as DaftarHadirPayload['judulFormat'],
                })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="DAFTAR HADIR">DAFTAR HADIR</option>
              <option value="DAFTAR HADIR RAPAT">DAFTAR HADIR RAPAT</option>
              <option value="DAFTAR HADIR KEGIATAN">DAFTAR HADIR KEGIATAN</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mode Tanda Tangan</label>
            <select
              value={payload.signatureMode}
              onChange={(e) =>
                onChange({
                  ...payload,
                  signatureMode: e.target.value as 'zigzag' | 'lurus',
                })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="zigzag">Zig-Zag Ganjil-Genap (1. ... | 2. ...)</option>
              <option value="lurus">1 Kolom Lurus</option>
            </select>
          </div>
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Nama Acara / Kegiatan</label>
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

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Tempat</label>
        <input
          type="text"
          value={payload.tempat}
          onChange={(e) => onChange({ ...payload, tempat: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
        />
      </div>

      {/* Kolom Tambahan */}
      {!dynamicOnly && (
        <div className="pt-3 border-t border-slate-200">
          <label className="block text-xs font-semibold text-slate-800 mb-2">
            Kolom Tabel yang Ditampilkan
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { key: 'jenisKelamin', label: 'L/P (Jenis Kelamin)' },
                { key: 'nipJabatan', label: 'NIP / Jabatan' },
                { key: 'instansi', label: 'Instansi / Unit Kerja' },
                { key: 'noHp', label: 'Nomor HP' },
              ] as const
            ).map((col) => {
              const checked =
                col.key === 'jenisKelamin'
                  ? payload.columns.jenisKelamin !== false
                  : Boolean(payload.columns[col.key]);
              return (
                <label
                  key={col.key}
                  className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      onChange({
                        ...payload,
                        columns: { ...payload.columns, [col.key]: e.target.checked },
                      })
                    }
                    className="rounded border-slate-300 text-[#7F1D3A]"
                  />
                  {col.label}
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode Peserta */}
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <label className="block text-xs font-semibold text-[#0D2340]">Sumber Baris Peserta</label>
        <div className="flex gap-2 p-1 bg-[#F4F6FA] border border-slate-200 rounded-lg">
          <button
            type="button"
            onClick={() => onChange({ ...payload, modePeserta: 'otomatis' })}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              payload.modePeserta === 'otomatis'
                ? 'bg-[#0D2340] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0D2340]'
            }`}
          >
            Daftar Peserta Terisi
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...payload, modePeserta: 'kosong' })}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              payload.modePeserta === 'kosong'
                ? 'bg-[#0D2340] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0D2340]'
            }`}
          >
            Baris Kosong (Tulis Tangan)
          </button>
        </div>

        {payload.modePeserta === 'kosong' ? (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Jumlah Baris Kosong
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={payload.jumlahBarisKosong}
              onChange={(e) =>
                onChange({ ...payload, jumlahBarisKosong: Math.max(1, Number(e.target.value)) })
              }
              className="w-36 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex gap-2">
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="">-- Tambah dari Master Pegawai --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nama} ({e.jabatan})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedEmpId}
                onClick={addFromMaster}
                className="btn-tactile inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-[#0D2340] hover:bg-[#163661] rounded-lg disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" /> Tambah
              </button>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs text-slate-500 tabular-nums">
                Total peserta: {payload.pesertaList.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...payload,
                    pesertaList: [
                      ...payload.pesertaList,
                      {
                        id: createId('dh'),
                        nama: '',
                        jenisKelamin: '',
                        nipJabatan: '',
                        instansi: '',
                        noHp: '',
                        keterangan: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Baris Manual
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {payload.pesertaList.map((row, idx) => (
                <div key={row.id} className="p-2.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                      Peserta #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...payload,
                          pesertaList: payload.pesertaList.filter((r) => r.id !== row.id),
                        })
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={row.nama}
                        onChange={(e) => {
                          const next = [...payload.pesertaList];
                          next[idx] = { ...row, nama: e.target.value };
                          onChange({ ...payload, pesertaList: next });
                        }}
                        placeholder="Nama Peserta"
                        className="flex-1 min-w-0 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                      />
                      <select
                        value={row.jenisKelamin || ''}
                        onChange={(e) => {
                          const next = [...payload.pesertaList];
                          next[idx] = {
                            ...row,
                            jenisKelamin: e.target.value as '' | 'L' | 'P',
                          };
                          onChange({ ...payload, pesertaList: next });
                        }}
                        aria-label={`Jenis kelamin peserta ${idx + 1}`}
                        className="w-16 px-1.5 py-1 text-xs bg-white border border-slate-300 rounded shrink-0"
                      >
                        <option value="">L/P</option>
                        <option value="L">L</option>
                        <option value="P">P</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={row.nipJabatan}
                      onChange={(e) => {
                        const next = [...payload.pesertaList];
                        next[idx] = { ...row, nipJabatan: e.target.value };
                        onChange({ ...payload, pesertaList: next });
                      }}
                      placeholder="NIP / Jabatan"
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={row.instansi}
                      onChange={(e) => {
                        const next = [...payload.pesertaList];
                        next[idx] = { ...row, instansi: e.target.value };
                        onChange({ ...payload, pesertaList: next });
                      }}
                      placeholder="Instansi / Unit Kerja"
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                    <input
                      type="text"
                      value={row.noHp}
                      onChange={(e) => {
                        const next = [...payload.pesertaList];
                        next[idx] = { ...row, noHp: e.target.value };
                        onChange({ ...payload, pesertaList: next });
                      }}
                      placeholder="No. HP"
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {!dynamicOnly && (
        <div className="pt-3 border-t border-slate-200">
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Label Penandatangan Bawah
          </label>
          <select
            value={payload.penanggungJawabLabel}
            onChange={(e) =>
              onChange({
                ...payload,
                penanggungJawabLabel: e.target.value as 'Mengetahui,' | 'Penanggung Jawab,',
              })
            }
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          >
            <option value="Mengetahui,">Mengetahui,</option>
            <option value="Penanggung Jawab,">Penanggung Jawab,</option>
          </select>
        </div>
      )}
    </div>
  );
};
