import React from 'react';
import { Info } from 'lucide-react';
import {
  ClassificationCode,
  DocumentRecord,
  DocumentStatus,
  DraftDateMode,
  DraftNumberMode,
  DraftSignatureMode,
  Employee,
  OpdProfile,
  SignatureVariant,
} from '../../types/naskah';

interface SignatureNumberTabProps {
  doc: DocumentRecord;
  opdProfiles: OpdProfile[];
  employees: Employee[];
  classifications: ClassificationCode[];
  onChangeDoc: (updater: (prev: DocumentRecord) => DocumentRecord) => void;
}

export const SignatureNumberTab: React.FC<SignatureNumberTabProps> = ({
  doc,
  opdProfiles,
  employees,
  classifications,
  onChangeDoc,
}) => {
  const applyEmployeeSigner = (empId: string) => {
    const emp = employees.find((e) => e.id === empId);
    if (!emp) return;
    onChangeDoc((prev) => ({
      ...prev,
      signature: {
        ...prev.signature,
        gelarDepan: '',
        gelarBelakang: '',
        nama: emp.nama,
        nip: emp.nip,
        pangkatGolongan: emp.pangkatGolongan,
        jabatan: emp.jabatan,
      },
    }));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#0D2340]/[0.04] border border-[#0D2340]/15 text-xs text-slate-700">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#7F1D3A]" />
        <span>
          Aplikasi ini berfokus pada penyusunan draf surat. Nomor surat dan tanda tangan resmi akan diproses di aplikasi persuratan/TTE eksternal yang Anda gunakan.
        </span>
      </div>

      {/* Status & Profil OPD */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Status Draf</label>
          <select
            value={doc.status}
            onChange={(e) =>
              onChangeDoc((prev) => ({
                ...prev,
                status: e.target.value as DocumentStatus,
              }))
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="draft">Draf Penyusunan</option>
            <option value="final">Siap Diajukan (Ke Aplikasi Eksternal)</option>
            <option value="arsip">Arsip Draf</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Profil Kop OPD Aktif
          </label>
          <select
            value={doc.opdProfileId}
            onChange={(e) =>
              onChangeDoc((prev) => ({ ...prev, opdProfileId: e.target.value }))
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            {opdProfiles.map((opd) => (
              <option key={opd.id} value={opd.id}>
                {opd.namaOpd}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pengaturan Nomor & Tanggal Draf */}
      <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-3">
        <div className="text-xs font-semibold text-slate-800">
          Nomor &amp; Tanggal Surat (Untuk Aplikasi Eksternal)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Mode Nomor Surat</label>
            <select
              value={doc.draftNumberMode || 'placeholder'}
              onChange={(e) =>
                onChangeDoc((prev) => ({
                  ...prev,
                  draftNumberMode: e.target.value as DraftNumberMode,
                }))
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            >
              <option value="placeholder">Variabel Placeholder (mis. {'${nomor_naskah}'})</option>
              <option value="kosong">Kosongkan (Titik-titik untuk diisi nanti)</option>
              <option value="manual">Isi Manual (Opsional)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Klasifikasi Referensi (Opsional)
            </label>
            {(() => {
              const inList = classifications.some((c) => c.kode === doc.kodeKlasifikasi);
              const selectValue = inList ? doc.kodeKlasifikasi : '__custom__';
              return (
                <div className="space-y-1.5">
                  <select
                    value={selectValue}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        if (inList) {
                          onChangeDoc((prev) => ({ ...prev, kodeKlasifikasi: '' }));
                        }
                      } else {
                        onChangeDoc((prev) => ({ ...prev, kodeKlasifikasi: e.target.value }));
                      }
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md font-mono"
                  >
                    {classifications.map((c) => (
                      <option key={c.id} value={c.kode}>
                        {c.kode} — {c.nama}
                      </option>
                    ))}
                    <option value="__custom__">+ Kode Klasifikasi Kustom...</option>
                  </select>
                  {!inList && (
                    <input
                      type="text"
                      value={doc.kodeKlasifikasi}
                      onChange={(e) =>
                        onChangeDoc((prev) => ({ ...prev, kodeKlasifikasi: e.target.value }))
                      }
                      placeholder="Ketik kode klasifikasi kustom, misal: 400.3.1"
                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#7F1D3A]/50 rounded-md"
                    />
                  )}
                </div>
              );
            })()}
          </div>
        </div>

        {doc.draftNumberMode === 'placeholder' && (
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">
              Teks Placeholder Nomor (sesuai template aplikasi persuratan Anda)
            </label>
            <input
              type="text"
              value={doc.nomorPlaceholderText}
              onChange={(e) =>
                onChangeDoc((prev) => ({ ...prev, nomorPlaceholderText: e.target.value }))
              }
              placeholder="${nomor_naskah} atau 000.1.5/.../DISKOMINFO/2026"
              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg"
            />
          </div>
        )}

        {doc.draftNumberMode === 'manual' && (
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Nomor Surat Manual</label>
            <input
              type="text"
              value={doc.nomorSurat}
              onChange={(e) =>
                onChangeDoc((prev) => ({ ...prev, nomorSurat: e.target.value }))
              }
              placeholder="Ketik nomor surat jika diperlukan"
              className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-lg"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] text-slate-600 mb-1">Mode Tanggal Surat</label>
            <select
              value={doc.draftDateMode || 'placeholder'}
              onChange={(e) =>
                onChangeDoc((prev) => ({
                  ...prev,
                  draftDateMode: e.target.value as DraftDateMode,
                }))
              }
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
            >
              <option value="placeholder">Variabel Placeholder (mis. {'${tanggal_naskah}'})</option>
              <option value="kosong">Kosongkan</option>
              <option value="manual">Pilih Tanggal Manual</option>
            </select>
          </div>

          {doc.draftDateMode === 'placeholder' && (
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">
                Teks Placeholder Tanggal
              </label>
              <input
                type="text"
                value={doc.tanggalPlaceholderText}
                onChange={(e) =>
                  onChangeDoc((prev) => ({ ...prev, tanggalPlaceholderText: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md"
              />
            </div>
          )}

          {doc.draftDateMode === 'manual' && (
            <div>
              <label className="block text-[11px] text-slate-600 mb-1">Tanggal Surat</label>
              <input
                type="date"
                value={doc.tanggalSurat}
                onChange={(e) =>
                  onChangeDoc((prev) => ({ ...prev, tanggalSurat: e.target.value }))
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
              />
            </div>
          )}
        </div>
      </div>

      {/* Mode Tanda Tangan Draf */}
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-800 mb-1">
            Mode Blok Tanda Tangan pada Draf
          </label>
          <select
            value={doc.draftSignatureMode || 'variabel_tte'}
            onChange={(e) =>
              onChangeDoc((prev) => ({
                ...prev,
                draftSignatureMode: e.target.value as DraftSignatureMode,
              }))
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
          >
            <option value="variabel_tte">
              Variabel TTE Eksternal (${'{ttd_pengirim}'}, ${'{nama_pengirim}'}, dll.)
            </option>
            <option value="ruang_tte">
              Kotak Ruang Kosong TTE (Siap Tempel di Aplikasi Lain)
            </option>
            <option value="jabatan_saja">
              Nama Jabatan Saja (Tanpa Nama/NIP)
            </option>
            <option value="sembunyikan">
              Sembunyikan Blok Tanda Tangan (Naskah Bersih)
            </option>
            <option value="lengkap_opsional">
              Tampilkan Data Pejabat Lengkap (Opsional)
            </option>
          </select>
        </div>

        {doc.draftSignatureMode === 'variabel_tte' && (
          <div className="p-3 border border-slate-200 rounded-lg bg-slate-50/70 space-y-2">
            <div className="text-[11px] font-semibold text-slate-700">
              Tag Variabel TTE Aplikasi Eksternal (Bisa Disesuaikan)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={doc.ttePlaceholders.jabatanVar}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    ttePlaceholders: { ...prev.ttePlaceholders, jabatanVar: e.target.value },
                  }))
                }
                placeholder="Variabel Jabatan"
                className="px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
              />
              <input
                type="text"
                value={doc.ttePlaceholders.signVar}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    ttePlaceholders: { ...prev.ttePlaceholders, signVar: e.target.value },
                  }))
                }
                placeholder="Variabel QR / TTE"
                className="px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
              />
              <input
                type="text"
                value={doc.ttePlaceholders.namaVar}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    ttePlaceholders: { ...prev.ttePlaceholders, namaVar: e.target.value },
                  }))
                }
                placeholder="Variabel Nama Pejabat"
                className="px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
              />
              <input
                type="text"
                value={doc.ttePlaceholders.nipVar}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    ttePlaceholders: { ...prev.ttePlaceholders, nipVar: e.target.value },
                  }))
                }
                placeholder="Variabel NIP (opsional)"
                className="px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded"
              />
            </div>
          </div>
        )}

        {(doc.draftSignatureMode === 'jabatan_saja' ||
          doc.draftSignatureMode === 'lengkap_opsional') && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">Data Pejabat Penandatangan</span>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) applyEmployeeSigner(e.target.value);
                }}
                className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg"
              >
                <option value="">-- Isi dari Master Pegawai --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nama} ({e.jabatan})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Varian Kewenangan TTD
                </label>
                <select
                  value={doc.signature.variant}
                  onChange={(e) =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      signature: {
                        ...prev.signature,
                        variant: e.target.value as SignatureVariant,
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="langsung">Pejabat Langsung</option>
                  <option value="an">a.n. (Atas Nama)</option>
                  <option value="ub">a.n. ... u.b. (Untuk Beliau)</option>
                  <option value="plt">Plt. (Pelaksana Tugas)</option>
                  <option value="plh">Plh. (Pelaksana Harian)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kota Penandatanganan
                </label>
                <input
                  type="text"
                  value={doc.signature.kotaTandaTangan}
                  onChange={(e) =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      signature: { ...prev.signature, kotaTandaTangan: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {(doc.signature.variant === 'an' || doc.signature.variant === 'ub') && (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Atas Nama Jabatan (setelah a.n.)
                </label>
                <input
                  type="text"
                  value={doc.signature.atasNamaJabatan}
                  onChange={(e) =>
                    onChangeDoc((prev) => ({
                      ...prev,
                      signature: { ...prev.signature, atasNamaJabatan: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Jabatan Penandatangan
              </label>
              <input
                type="text"
                value={doc.signature.jabatan}
                onChange={(e) =>
                  onChangeDoc((prev) => ({
                    ...prev,
                    signature: { ...prev.signature, jabatan: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg"
              />
            </div>

            {doc.draftSignatureMode === 'lengkap_opsional' && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={doc.signature.gelarDepan}
                    onChange={(e) =>
                      onChangeDoc((prev) => ({
                        ...prev,
                        signature: { ...prev.signature, gelarDepan: e.target.value },
                      }))
                    }
                    placeholder="Gelar Depan"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    value={doc.signature.nama}
                    onChange={(e) =>
                      onChangeDoc((prev) => ({
                        ...prev,
                        signature: { ...prev.signature, nama: e.target.value },
                      }))
                    }
                    placeholder="Nama Pejabat"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    value={doc.signature.gelarBelakang}
                    onChange={(e) =>
                      onChangeDoc((prev) => ({
                        ...prev,
                        signature: { ...prev.signature, gelarBelakang: e.target.value },
                      }))
                    }
                    placeholder="Gelar Belakang"
                    className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={doc.signature.pangkatGolongan}
                    onChange={(e) =>
                      onChangeDoc((prev) => ({
                        ...prev,
                        signature: { ...prev.signature, pangkatGolongan: e.target.value },
                      }))
                    }
                    placeholder="Pangkat / Golongan"
                    className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                  <input
                    type="text"
                    value={doc.signature.nip}
                    onChange={(e) =>
                      onChangeDoc((prev) => ({
                        ...prev,
                        signature: { ...prev.signature, nip: e.target.value },
                      }))
                    }
                    placeholder="NIP"
                    className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
