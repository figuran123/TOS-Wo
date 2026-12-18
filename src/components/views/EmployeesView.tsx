import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, Upload } from 'lucide-react';
import { Employee } from '../../types/naskah';
import { createId } from '../../utils/documentFactory';

interface EmployeesViewProps {
  employees: Employee[];
  onSaveEmployees: (next: Employee[]) => void;
  onNotify?: (message: string) => void;
}

export const EmployeesView: React.FC<EmployeesViewProps> = ({
  employees,
  onSaveEmployees,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Employee | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [rawPaste, setRawPaste] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter((e) =>
      `${e.nama} ${e.nip} ${e.jabatan} ${e.unitKerja} ${e.pangkatGolongan}`
        .toLowerCase()
        .includes(q)
    );
  }, [employees, search]);

  const startNew = () => {
    setEditing({
      id: createId('emp'),
      nama: '',
      nip: '',
      pangkatGolongan: '',
      jabatan: '',
      unitKerja: '',
      noHp: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.nama.trim()) return;
    const exists = employees.some((item) => item.id === editing.id);
    const next = exists
      ? employees.map((item) => (item.id === editing.id ? editing : item))
      : [...employees, editing];
    onSaveEmployees(next);
    setEditing(null);
    onNotify?.(exists ? 'Data pegawai diperbarui.' : 'Pegawai baru ditambahkan.');
  };

  const handleBulkImport = () => {
    const lines = rawPaste
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const imported: Employee[] = lines.map((line) => {
      const separator = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
      const cols = line.split(separator).map((c) => c.trim());
      return {
        id: createId('emp'),
        nama: cols[0] || 'Tanpa Nama',
        nip: cols[1] || '',
        pangkatGolongan: cols[2] || '',
        jabatan: cols[3] || '',
        unitKerja: cols[4] || '',
        noHp: cols[5] || '',
      };
    });

    onSaveEmployees([...employees, ...imported]);
    setRawPaste('');
    setShowImport(false);
    onNotify?.(`${imported.length} data pegawai berhasil diimpor.`);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340] tracking-tight">Master Data Pegawai</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Basis data pegawai untuk pengisian otomatis Surat Tugas, Daftar Hadir, Undangan, dan Pejabat Penandatangan.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowImport((v) => !v)}
            className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0D2340] bg-white border border-slate-300 rounded-xl hover:border-[#7F1D3A]/40 hover:text-[#7F1D3A] whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Impor Tempel / CSV
          </button>
          <button
            type="button"
            onClick={startNew}
            className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-xl hover:bg-[#65152C] shadow-xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Tambah Pegawai
          </button>
        </div>
      </div>

      {showImport && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 shadow-xs">
          <div className="text-sm font-semibold text-[#0D2340]">
            Impor Tempel Cepat (CSV / Excel Tab-Separated)
          </div>
          <p className="text-xs text-slate-600">
            Tempel data pegawai per baris dengan urutan kolom: <span className="font-mono">Nama, NIP, Pangkat/Golongan, Jabatan, Unit Kerja, No. HP</span>
          </p>
          <textarea
            rows={4}
            value={rawPaste}
            onChange={(e) => setRawPaste(e.target.value)}
            placeholder="Contoh:&#10;Rina Kusuma, S.E., 198702142011012004, Penata (III/c), Kepala Subbagian Keuangan, Sekretariat, 08123456789"
            className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowImport(false)}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleBulkImport}
              className="btn-tactile px-4 py-1.5 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg"
            >
              Proses Impor
            </button>
          </div>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs"
        >
          <h2 className="text-sm font-semibold text-[#0D2340]">
            {employees.some((e) => e.id === editing.id) ? 'Edit Data Pegawai' : 'Tambah Pegawai Baru'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Lengkap &amp; Gelar *</label>
              <input
                type="text"
                required
                value={editing.nama}
                onChange={(e) => setEditing({ ...editing, nama: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">NIP</label>
              <input
                type="text"
                value={editing.nip}
                onChange={(e) => setEditing({ ...editing, nip: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pangkat / Golongan</label>
              <input
                type="text"
                value={editing.pangkatGolongan}
                onChange={(e) => setEditing({ ...editing, pangkatGolongan: e.target.value })}
                placeholder="Penata (III/c)"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Jabatan</label>
              <input
                type="text"
                value={editing.jabatan}
                onChange={(e) => setEditing({ ...editing, jabatan: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Unit Kerja / Bidang</label>
              <input
                type="text"
                value={editing.unitKerja}
                onChange={(e) => setEditing({ ...editing, unitKerja: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">No. HP</label>
              <input
                type="text"
                value={editing.noHp || ''}
                onChange={(e) => setEditing({ ...editing, noHp: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn-tactile px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] hover:bg-[#65152C] rounded-lg"
            >
              Simpan Pegawai
            </button>
          </div>
        </form>
      )}

      {/* Search & Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIP, pangkat, atau jabatan..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {filtered.length} pegawai
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F4F6FA] border-b border-slate-200 font-semibold text-[#0D2340]">
                <th className="px-4 py-3">Nama / NIP</th>
                <th className="px-4 py-3">Pangkat / Golongan</th>
                <th className="px-4 py-3">Jabatan</th>
                <th className="px-4 py-3">Unit Kerja</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{emp.nama}</div>
                    <div className="font-mono text-slate-500 tabular-nums">{emp.nip || '-'}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{emp.pangkatGolongan || '-'}</td>
                  <td className="px-4 py-3 text-slate-700">{emp.jabatan || '-'}</td>
                  <td className="px-4 py-3 text-slate-700">{emp.unitKerja || '-'}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {confirmDeleteId === emp.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onSaveEmployees(employees.filter((e) => e.id !== emp.id));
                            setConfirmDeleteId(null);
                            onNotify?.('Data pegawai dihapus.');
                          }}
                          className="px-2 py-1 text-[11px] font-semibold text-white bg-red-600 rounded hover:bg-red-700"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-[11px] text-slate-600 bg-slate-100 rounded hover:bg-slate-200"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditing(emp)}
                          className="btn-tactile p-1.5 text-slate-600 hover:text-[#7F1D3A] rounded-lg hover:bg-[#FDF2F5]"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(emp.id)}
                          className="p-1.5 text-slate-500 hover:text-red-600 rounded hover:bg-red-50"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
