import React, { useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import { Employee, SuratTugasPayload } from '../../../types/naskah';
import { AiTextarea } from '../../ai/AiTextarea';
import { createId } from '../../../utils/documentFactory';
import { StaticFieldsBanner } from './StaticFieldsBanner';

interface Props {
  payload: SuratTugasPayload;
  employees: Employee[];
  dynamicOnly?: boolean;
  onShowAllFields?: () => void;
  onChange: (next: SuratTugasPayload) => void;
}

export const SuratTugasForm: React.FC<Props> = ({
  payload,
  employees,
  dynamicOnly = false,
  onShowAllFields,
  onChange,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');

  const addDasar = () => {
    onChange({ ...payload, dasarList: [...payload.dasarList, ''] });
  };

  const updateDasar = (idx: number, val: string) => {
    const next = [...payload.dasarList];
    next[idx] = val;
    onChange({ ...payload, dasarList: next });
  };

  const removeDasar = (idx: number) => {
    onChange({ ...payload, dasarList: payload.dasarList.filter((_, i) => i !== idx) });
  };

  const addEmployeeRecipient = () => {
    const emp = employees.find((e) => e.id === selectedEmpId);
    if (!emp) return;
    if (payload.penerimaList.some((r) => r.employeeId === emp.id)) return;
    onChange({
      ...payload,
      penerimaList: [
        ...payload.penerimaList,
        {
          id: createId('rec'),
          employeeId: emp.id,
          nama: emp.nama,
          nip: emp.nip,
          pangkatGolongan: emp.pangkatGolongan,
          jabatan: emp.jabatan,
        },
      ],
    });
    setSelectedEmpId('');
  };

  const addManualRecipient = () => {
    onChange({
      ...payload,
      penerimaList: [
        ...payload.penerimaList,
        { id: createId('rec'), nama: '', nip: '', pangkatGolongan: '', jabatan: '' },
      ],
    });
  };

  return (
    <div className="space-y-5">
      {dynamicOnly && (
        <StaticFieldsBanner
          items={[
            `Judul: ${payload.judulCustom || 'SURAT TUGAS'}`,
            'Keterangan Anggaran',
            'Kalimat Penutup Baku',
            `Tembusan (${payload.tembusan.length})`,
          ]}
          onShowAllFields={onShowAllFields}
        />
      )}

      {!dynamicOnly && (
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Judul Surat (Bisa Disesuaikan)
          </label>
          <input
            type="text"
            value={payload.judulCustom ?? 'SURAT TUGAS'}
            onChange={(e) => onChange({ ...payload, judulCustom: e.target.value })}
            placeholder="SURAT TUGAS atau SURAT PERINTAH TUGAS"
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
      )}

      {/* Dasar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#0D2340]">Dasar Penugasan</label>
          <button
            type="button"
            onClick={addDasar}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Poin Dasar
          </button>
        </div>
        {payload.dasarList.map((d, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="text-xs text-slate-500 mt-2.5 w-5 tabular-nums">{idx + 1}.</span>
            <div className="flex-1">
              <AiTextarea
                label={`Poin Dasar ${idx + 1}`}
                value={d}
                onChange={(val) => updateDasar(idx, val)}
                docType="Surat Tugas"
                fieldName={`Dasar Poin ${idx + 1}`}
                rows={2}
              />
            </div>
            {payload.dasarList.length > 1 && (
              <button
                type="button"
                onClick={() => removeDasar(idx)}
                className="p-1.5 mt-6 text-slate-400 hover:text-red-600 rounded"
                title="Hapus poin dasar"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Kepada / Penerima Tugas */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-semibold text-[#0D2340]">
            Pegawai yang Ditugaskan (Kepada)
          </label>
          <button
            type="button"
            onClick={addManualRecipient}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F1D3A] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Baris Manual
          </button>
        </div>

        <div className="flex gap-2">
          <select
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
            className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#7F1D3A]"
          >
            <option value="">-- Pilih dari Master Pegawai --</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.nama} — {emp.jabatan}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addEmployeeRecipient}
            disabled={!selectedEmpId}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0D2340] rounded-lg hover:bg-[#163661] disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Tambahkan
          </button>
        </div>

        <div className="space-y-2.5">
          {payload.penerimaList.map((rec, idx) => (
            <div key={rec.id} className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  Pegawai #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...payload,
                      penerimaList: payload.penerimaList.filter((r) => r.id !== rec.id),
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
                  value={rec.nama}
                  onChange={(e) => {
                    const next = [...payload.penerimaList];
                    next[idx] = { ...rec, nama: e.target.value };
                    onChange({ ...payload, penerimaList: next });
                  }}
                  placeholder="Nama Lengkap & Gelar"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  value={rec.nip}
                  onChange={(e) => {
                    const next = [...payload.penerimaList];
                    next[idx] = { ...rec, nip: e.target.value };
                    onChange({ ...payload, penerimaList: next });
                  }}
                  placeholder="NIP"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md font-mono"
                />
                <input
                  type="text"
                  value={rec.pangkatGolongan}
                  onChange={(e) => {
                    const next = [...payload.penerimaList];
                    next[idx] = { ...rec, pangkatGolongan: e.target.value };
                    onChange({ ...payload, penerimaList: next });
                  }}
                  placeholder="Pangkat / Golongan"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  value={rec.jabatan}
                  onChange={(e) => {
                    const next = [...payload.penerimaList];
                    next[idx] = { ...rec, jabatan: e.target.value };
                    onChange({ ...payload, penerimaList: next });
                  }}
                  placeholder="Jabatan"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Untuk */}
      <div className="space-y-3 pt-3 border-t border-slate-200">
        <AiTextarea
          label="Uraian Tugas (Untuk)"
          value={payload.uraianTugas}
          onChange={(val) => onChange({ ...payload, uraianTugas: val })}
          docType="Surat Tugas"
          fieldName="Uraian Tugas"
          rows={3}
        />
        <AiTextarea
          label="Tujuan Tugas"
          value={payload.tujuanTugas}
          onChange={(val) => onChange({ ...payload, tujuanTugas: val })}
          docType="Surat Tugas"
          fieldName="Tujuan Tugas"
          rows={2}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Mulai</label>
            <input
              type="date"
              value={payload.tanggalMulai}
              onChange={(e) => onChange({ ...payload, tanggalMulai: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Tanggal Selesai</label>
            <input
              type="date"
              value={payload.tanggalSelesai}
              onChange={(e) => onChange({ ...payload, tanggalSelesai: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Lokasi / Tempat Tugas</label>
          <input
            type="text"
            value={payload.lokasi}
            onChange={(e) => onChange({ ...payload, lokasi: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
          />
        </div>
        {!dynamicOnly && (
          <>
            <AiTextarea
              label="Keterangan Sumber Anggaran / Catatan Tambahan"
              value={payload.keteranganAnggaran}
              onChange={(val) => onChange({ ...payload, keteranganAnggaran: val })}
              docType="Surat Tugas"
              fieldName="Keterangan Anggaran"
              rows={2}
            />
            <AiTextarea
              label="Kalimat Penutup Baku"
              value={
                payload.kalimatPenutup ??
                'Demikian Surat Tugas ini dibuat untuk dilaksanakan dengan penuh tanggung jawab serta melaporkan hasilnya setelah selesai melaksanakan tugas.'
              }
              onChange={(val) => onChange({ ...payload, kalimatPenutup: val })}
              docType="Surat Tugas"
              fieldName="Kalimat Penutup"
              rows={2}
            />
          </>
        )}
      </div>

      {/* Tembusan */}
      {!dynamicOnly && (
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
                placeholder="Contoh: Arsip."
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
      )}
    </div>
  );
};
