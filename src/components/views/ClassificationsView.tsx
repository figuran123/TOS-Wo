import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { ClassificationCode, DocumentType } from '../../types/naskah';
import { createId } from '../../utils/documentFactory';
import { DOC_TYPE_LABELS } from '../../utils/numbering';

interface ClassificationsViewProps {
  classifications: ClassificationCode[];
  onSaveClassifications: (next: ClassificationCode[]) => void;
  onNotify?: (message: string) => void;
}

export const ClassificationsView: React.FC<ClassificationsViewProps> = ({
  classifications,
  onSaveClassifications,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ClassificationCode | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return classifications;
    return classifications.filter((c) =>
      `${c.kode} ${c.nama} ${c.keterangan}`.toLowerCase().includes(q)
    );
  }, [classifications, search]);

  const startNew = () => {
    setEditing({
      id: createId('klas'),
      kode: '',
      nama: '',
      keterangan: '',
      kategoriDefault: 'kustom',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.kode.trim() || !editing.nama.trim()) return;
    const exists = classifications.some((c) => c.id === editing.id);
    const next = exists
      ? classifications.map((c) => (c.id === editing.id ? editing : c))
      : [...classifications, editing];
    onSaveClassifications(next);
    setEditing(null);
    onNotify?.(exists ? 'Kode klasifikasi diperbarui.' : 'Kode klasifikasi ditambahkan.');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#0D2340] tracking-tight">Master Kode Klasifikasi Arsip</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Daftar kode klasifikasi surat dinas sesuai pedoman kearsipan untuk penomoran otomatis.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="btn-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#7F1D3A] rounded-xl hover:bg-[#65152C] shadow-xs whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Kode Klasifikasi
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4 shadow-xs"
        >
          <h2 className="text-sm font-semibold text-[#0D2340]">
            {classifications.some((c) => c.id === editing.id)
              ? 'Ubah Kode Klasifikasi'
              : 'Kode Klasifikasi Baru'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Kode *</label>
              <input
                type="text"
                required
                value={editing.kode}
                onChange={(e) => setEditing({ ...editing, kode: e.target.value })}
                placeholder="Contoh: 000.1.5"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nama Klasifikasi *</label>
              <input
                type="text"
                required
                value={editing.nama}
                onChange={(e) => setEditing({ ...editing, nama: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kategori Dokumen Default
              </label>
              <select
                value={editing.kategoriDefault || 'kustom'}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    kategoriDefault: e.target.value as DocumentType,
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((t) => (
                  <option key={t} value={t}>
                    {DOC_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1">Keterangan</label>
              <input
                type="text"
                value={editing.keterangan}
                onChange={(e) => setEditing({ ...editing, keterangan: e.target.value })}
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
              Simpan Kode
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode atau nama klasifikasi..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <span className="text-xs text-slate-500 tabular-nums">{filtered.length} kode</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F4F6FA] border-b border-slate-200 font-semibold text-[#0D2340]">
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Klasifikasi</th>
                <th className="px-4 py-3">Kategori Default</th>
                <th className="px-4 py-3">Keterangan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-semibold text-[#0D2340] tabular-nums whitespace-nowrap">
                    {item.kode}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.nama}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {item.kategoriDefault ? DOC_TYPE_LABELS[item.kategoriDefault] : '-'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.keterangan || '-'}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {confirmDeleteId === item.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onSaveClassifications(
                              classifications.filter((c) => c.id !== item.id)
                            );
                            setConfirmDeleteId(null);
                            onNotify?.('Kode klasifikasi dihapus.');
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
                          onClick={() => setEditing(item)}
                          className="btn-tactile p-1.5 text-slate-600 hover:text-[#7F1D3A] rounded-lg hover:bg-[#FDF2F5]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 text-slate-500 hover:text-red-600 rounded hover:bg-red-50"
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
